import { useState, useCallback, useRef, useEffect } from 'react';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { GameState, GameObjects, GameScene, TouchState } from '../types/game';
import { initThreeJS, handleResize } from '../utils/sceneSetup';
import { initPhysics } from '../utils/physics';
import { createPlayer, createGroundSegment, createObstacle, GAME_CONSTANTS } from '../utils/gameObjects';

export const useGame = () => {
  const [gameState, setGameState] = useState<GameState>({
    isGameOver: false,
    score: 0,
    gameSpeed: 0.05,
    currentLane: 1,
    isPlaying: false
  });

  const sceneRef = useRef<GameScene>({
    scene: null,
    camera: null,
    renderer: null,
    world: null
  });

  const gameObjectsRef = useRef<GameObjects>({
    playerBody: null,
    playerMesh: null,
    groundBodies: [],
    obstacleBodies: [],
    obstacleMeshes: []
  });

  const gameDataRef = useRef({
    lastSegmentZ: 0,
    animationId: 0,
    materials: { ground: null as any, player: null as any, obstacle: null as any }
  });

  const touchStateRef = useRef<TouchState>({
    startX: 0,
    startY: 0,
    endX: 0,
    endY: 0
  });

  const initGame = useCallback((canvas: HTMLCanvasElement) => {
    // Initialize Three.js
    const { scene, camera, renderer } = initThreeJS(canvas);
    sceneRef.current = { scene, camera, renderer, world: null };

    // Initialize physics
    const { world, materials } = initPhysics();
    sceneRef.current.world = world;
    gameDataRef.current.materials = materials;

    // Create player
    const { playerMesh, playerBody } = createPlayer(scene, world, materials.player);
    gameObjectsRef.current.playerBody = playerBody;
    gameObjectsRef.current.playerMesh = playerMesh;

    // Add collision listener
    playerBody.addEventListener('collide', (e: any) => {
      if (!gameState.isGameOver && gameObjectsRef.current.obstacleBodies.includes(e.body)) {
        setGameState(prev => ({ ...prev, isGameOver: true }));
      }
    });

    // Handle window resize
    const onResize = () => {
      if (camera && renderer) {
        handleResize(camera, renderer);
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
    };
  }, [gameState.isGameOver]);

  const resetGame = useCallback(() => {
    const { scene, world } = sceneRef.current;
    const objects = gameObjectsRef.current;

    if (!scene || !world) return;

    // Clear existing objects
    objects.groundBodies.forEach(g => {
      scene.remove(g.mesh);
      world.removeBody(g.body);
    });
    objects.obstacleMeshes.forEach(m => scene.remove(m));
    objects.obstacleBodies.forEach(b => world.removeBody(b));

    objects.groundBodies = [];
    objects.obstacleMeshes = [];
    objects.obstacleBodies = [];

    // Reset game state
    setGameState({
      isGameOver: false,
      score: 0,
      gameSpeed: 0.05,
      currentLane: 1,
      isPlaying: true
    });

    // Reset player position
    if (objects.playerBody && objects.playerMesh) {
      objects.playerBody.position.set(0, 1.5, 0);
      objects.playerBody.velocity.set(0, 0, 0);
      objects.playerBody.angularVelocity.set(0, 0, 0);
      objects.playerMesh.position.copy(objects.playerBody.position as any);
      objects.playerMesh.quaternion.copy(objects.playerBody.quaternion as any);
    }

    // Reset path generation
    gameDataRef.current.lastSegmentZ = 0;

    // Create initial ground segments
    for (let i = 0; i < GAME_CONSTANTS.SEGMENTS_TO_KEEP; i++) {
      const ground = createGroundSegment(
        scene,
        world,
        gameDataRef.current.materials.ground,
        gameDataRef.current.lastSegmentZ
      );
      objects.groundBodies.push(ground);
      gameDataRef.current.lastSegmentZ -= GAME_CONSTANTS.PATH_SEGMENT_LENGTH;
    }
  }, []);

  const generatePath = useCallback(() => {
    const { scene, world } = sceneRef.current;
    const objects = gameObjectsRef.current;

    if (!scene || !world || !objects.playerBody) return;

    // Remove old ground segments
    while (objects.groundBodies.length > GAME_CONSTANTS.SEGMENTS_TO_KEEP) {
      const oldGround = objects.groundBodies.shift();
      if (oldGround) {
        scene.remove(oldGround.mesh);
        world.removeBody(oldGround.body);
      }
    }

    // Remove old obstacles
    for (let i = objects.obstacleBodies.length - 1; i >= 0; i--) {
      if (objects.obstacleBodies[i].position.z > objects.playerBody.position.z + 10) {
        scene.remove(objects.obstacleMeshes[i]);
        world.removeBody(objects.obstacleBodies[i]);
        objects.obstacleMeshes.splice(i, 1);
        objects.obstacleBodies.splice(i, 1);
      }
    }

    // Generate new segments
    while (objects.playerBody.position.z < gameDataRef.current.lastSegmentZ + (GAME_CONSTANTS.PATH_SEGMENT_LENGTH * 2)) {
      const ground = createGroundSegment(
        scene,
        world,
        gameDataRef.current.materials.ground,
        gameDataRef.current.lastSegmentZ
      );
      objects.groundBodies.push(ground);

      // Add obstacles
      if (Math.random() < 0.7) {
        const numObstacles = Math.floor(Math.random() * 2) + 1;
        const availableLanes = [0, 1, 2].sort(() => 0.5 - Math.random());
        
        for (let i = 0; i < numObstacles; i++) {
          const laneIndex = availableLanes[i];
          const xPos = (laneIndex - 1) * GAME_CONSTANTS.LANE_WIDTH;
          const obstacleZ = gameDataRef.current.lastSegmentZ - 
            GAME_CONSTANTS.PATH_SEGMENT_LENGTH / 2 + 
            (Math.random() * GAME_CONSTANTS.PATH_SEGMENT_LENGTH * 0.8 - 
             GAME_CONSTANTS.PATH_SEGMENT_LENGTH * 0.4);
          
          const obstacle = createObstacle(
            scene,
            world,
            gameDataRef.current.materials.obstacle,
            xPos,
            obstacleZ
          );
          objects.obstacleMeshes.push(obstacle.mesh);
          objects.obstacleBodies.push(obstacle.body);
        }
      }

      gameDataRef.current.lastSegmentZ -= GAME_CONSTANTS.PATH_SEGMENT_LENGTH;
    }
  }, []);

  const animate = useCallback(() => {
    if (gameState.isGameOver) return;

    const { scene, camera, renderer, world } = sceneRef.current;
    const objects = gameObjectsRef.current;

    if (!scene || !camera || !renderer || !world || !objects.playerBody || !objects.playerMesh) {
      gameDataRef.current.animationId = requestAnimationFrame(animate);
      return;
    }

    // Step physics
    world.step(1 / 60);

    // Update player mesh
    objects.playerMesh.position.copy(objects.playerBody.position as any);
    objects.playerMesh.quaternion.copy(objects.playerBody.quaternion as any);

    // Move player forward
    objects.playerBody.position.z -= gameState.gameSpeed;
    
    setGameState(prev => ({
      ...prev,
      score: prev.score + gameState.gameSpeed
    }));

    // Lane movement
    const targetX = (gameState.currentLane - 1) * GAME_CONSTANTS.LANE_WIDTH;
    const currentX = objects.playerBody.position.x;
    
    if (Math.abs(targetX - currentX) > 0.1) {
      const forceDirection = targetX > currentX ? 1 : -1;
      objects.playerBody.velocity.x = forceDirection * GAME_CONSTANTS.PLAYER_MOVE_SPEED * 60;
    } else {
      objects.playerBody.position.x = targetX;
      objects.playerBody.velocity.x = 0;
    }

    // Update camera
    camera.position.z = objects.playerMesh.position.z + 10;
    camera.position.x = objects.playerMesh.position.x;
    camera.lookAt(
      objects.playerMesh.position.x,
      objects.playerMesh.position.y + 2,
      objects.playerMesh.position.z - 5
    );

    // Check if player fell
    if (objects.playerBody.position.y < -5) {
      setGameState(prev => ({ ...prev, isGameOver: true }));
      return;
    }

    generatePath();
    renderer.render(scene, camera);

    gameDataRef.current.animationId = requestAnimationFrame(animate);
  }, [gameState, generatePath]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (gameState.isGameOver) return;

    const objects = gameObjectsRef.current;
    if (!objects.playerBody) return;

    // Lane changes
    if ((event.code === 'ArrowLeft' || event.code === 'KeyA') && gameState.currentLane > 0) {
      setGameState(prev => ({ ...prev, currentLane: prev.currentLane - 1 }));
    } else if ((event.code === 'ArrowRight' || event.code === 'KeyD') && gameState.currentLane < 2) {
      setGameState(prev => ({ ...prev, currentLane: prev.currentLane + 1 }));
    }

    // Jump
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      const world = sceneRef.current.world;
      if (!world) return;

      const contact = world.contacts.find((c: any) =>
        (c.bi === objects.playerBody && objects.groundBodies.some(g => g.body === c.bj)) ||
        (c.bj === objects.playerBody && objects.groundBodies.some(g => g.body === c.bi))
      );

      if (contact && objects.playerBody.velocity.y < 0.1) {
        objects.playerBody.velocity.y = GAME_CONSTANTS.PLAYER_JUMP_FORCE;
      }
    }
  }, [gameState]);

  const handleTouchStart = useCallback((event: TouchEvent) => {
    if (gameState.isGameOver) return;
    touchStateRef.current.startX = event.touches[0].clientX;
    touchStateRef.current.startY = event.touches[0].clientY;
  }, [gameState.isGameOver]);

  const handleTouchEnd = useCallback((event: TouchEvent) => {
    if (gameState.isGameOver) return;
    
    touchStateRef.current.endX = event.changedTouches[0].clientX;
    touchStateRef.current.endY = event.changedTouches[0].clientY;

    const deltaX = touchStateRef.current.endX - touchStateRef.current.startX;
    const deltaY = touchStateRef.current.endY - touchStateRef.current.startY;

    // Horizontal swipe for lane change
    if (Math.abs(deltaX) > GAME_CONSTANTS.SWIPE_THRESHOLD && Math.abs(deltaY) < Math.abs(deltaX)) {
      if (deltaX > 0 && gameState.currentLane < 2) {
        setGameState(prev => ({ ...prev, currentLane: prev.currentLane + 1 }));
      } else if (deltaX < 0 && gameState.currentLane > 0) {
        setGameState(prev => ({ ...prev, currentLane: prev.currentLane - 1 }));
      }
    }
    // Vertical swipe up for jump
    else if (deltaY < -GAME_CONSTANTS.SWIPE_THRESHOLD && Math.abs(deltaX) < Math.abs(deltaY)) {
      const objects = gameObjectsRef.current;
      const world = sceneRef.current.world;
      
      if (!objects.playerBody || !world) return;

      const contact = world.contacts.find((c: any) =>
        (c.bi === objects.playerBody && objects.groundBodies.some(g => g.body === c.bj)) ||
        (c.bj === objects.playerBody && objects.groundBodies.some(g => g.body === c.bi))
      );

      if (contact && objects.playerBody.velocity.y < 0.1) {
        objects.playerBody.velocity.y = GAME_CONSTANTS.PLAYER_JUMP_FORCE;
      }
    }
  }, [gameState]);

  const jump = useCallback(() => {
    if (gameState.isGameOver) return;
    
    const objects = gameObjectsRef.current;
    const world = sceneRef.current.world;
    
    if (!objects.playerBody || !world) return;

    const contact = world.contacts.find((c: any) =>
      (c.bi === objects.playerBody && objects.groundBodies.some(g => g.body === c.bj)) ||
      (c.bj === objects.playerBody && objects.groundBodies.some(g => g.body === c.bi))
    );

    if (contact && objects.playerBody.velocity.y < 0.1) {
      objects.playerBody.velocity.y = GAME_CONSTANTS.PLAYER_JUMP_FORCE;
    }
  }, [gameState.isGameOver]);

  const moveLeft = useCallback(() => {
    if (!gameState.isGameOver && gameState.currentLane > 0) {
      setGameState(prev => ({ ...prev, currentLane: prev.currentLane - 1 }));
    }
  }, [gameState.isGameOver, gameState.currentLane]);

  const moveRight = useCallback(() => {
    if (!gameState.isGameOver && gameState.currentLane < 2) {
      setGameState(prev => ({ ...prev, currentLane: prev.currentLane + 1 }));
    }
  }, [gameState.isGameOver, gameState.currentLane]);

  // Start animation loop when playing
  useEffect(() => {
    if (gameState.isPlaying && !gameState.isGameOver) {
      gameDataRef.current.animationId = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(gameDataRef.current.animationId);
    }

    return () => {
      cancelAnimationFrame(gameDataRef.current.animationId);
    };
  }, [gameState.isPlaying, gameState.isGameOver, animate]);

  return {
    gameState,
    initGame,
    resetGame,
    handleKeyDown,
    handleTouchStart,
    handleTouchEnd,
    jump,
    moveLeft,
    moveRight
  };
};