import * as THREE from 'three';
import * as CANNON from 'cannon-es';

const LANE_WIDTH = 3;
const PATH_SEGMENT_LENGTH = 30;

export const createPlayer = (
  scene: THREE.Scene,
  world: CANNON.World,
  playerMaterial: CANNON.Material
) => {
  const playerWidth = 1;
  const playerHeight = 2;
  const playerDepth = 1;

  // Create mesh
  const playerGeometry = new THREE.BoxGeometry(playerWidth, playerHeight, playerDepth);
  const material = new THREE.MeshLambertMaterial({ color: 0xf97316 }); // Orange color
  const playerMesh = new THREE.Mesh(playerGeometry, material);
  playerMesh.position.set(0, playerHeight / 2 + 0.1, 0);
  playerMesh.castShadow = true;
  scene.add(playerMesh);

  // Create physics body
  const playerShape = new CANNON.Box(new CANNON.Vec3(
    playerWidth / 2, 
    playerHeight / 2, 
    playerDepth / 2
  ));
  const playerBody = new CANNON.Body({ 
    mass: 5, 
    shape: playerShape, 
    material: playerMaterial 
  });
  playerBody.position.copy(playerMesh.position as any);
  playerBody.fixedRotation = true;
  world.addBody(playerBody);

  return { playerMesh, playerBody };
};

export const createGroundSegment = (
  scene: THREE.Scene,
  world: CANNON.World,
  groundMaterial: CANNON.Material,
  zPosition: number
) => {
  const groundWidth = LANE_WIDTH * 3;
  const groundHeight = 0.5;
  const groundDepth = PATH_SEGMENT_LENGTH;

  // Create mesh
  const groundGeometry = new THREE.BoxGeometry(groundWidth, groundHeight, groundDepth);
  const material = new THREE.MeshLambertMaterial({ color: 0x475569 }); // Slate color
  const groundMesh = new THREE.Mesh(groundGeometry, material);
  groundMesh.position.set(0, -groundHeight / 2, zPosition);
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // Create physics body
  const groundShape = new CANNON.Box(new CANNON.Vec3(
    groundWidth / 2, 
    groundHeight / 2, 
    groundDepth / 2
  ));
  const groundBody = new CANNON.Body({ 
    mass: 0, 
    shape: groundShape, 
    material: groundMaterial 
  });
  groundBody.position.copy(groundMesh.position as any);
  world.addBody(groundBody);

  return { mesh: groundMesh, body: groundBody };
};

export const createObstacle = (
  scene: THREE.Scene,
  world: CANNON.World,
  obstacleMaterial: CANNON.Material,
  xPosition: number,
  zPosition: number
) => {
  const obstacleHeight = Math.random() * 2 + 1;
  const obstacleWidth = LANE_WIDTH * 0.8;
  const obstacleDepth = 1;

  // Create mesh
  const obstacleGeometry = new THREE.BoxGeometry(obstacleWidth, obstacleHeight, obstacleDepth);
  const material = new THREE.MeshLambertMaterial({ color: 0xef4444 }); // Red color
  const obstacleMesh = new THREE.Mesh(obstacleGeometry, material);
  obstacleMesh.position.set(xPosition, obstacleHeight / 2, zPosition);
  obstacleMesh.castShadow = true;
  scene.add(obstacleMesh);

  // Create physics body
  const obstacleShape = new CANNON.Box(new CANNON.Vec3(
    obstacleWidth / 2, 
    obstacleHeight / 2, 
    obstacleDepth / 2
  ));
  const obstacleBody = new CANNON.Body({ 
    mass: 0, 
    shape: obstacleShape, 
    material: obstacleMaterial 
  });
  obstacleBody.position.copy(obstacleMesh.position as any);
  world.addBody(obstacleBody);

  return { mesh: obstacleMesh, body: obstacleBody };
};

export const GAME_CONSTANTS = {
  LANE_WIDTH,
  PATH_SEGMENT_LENGTH,
  NUMBER_OF_LANES: 3,
  SEGMENTS_TO_KEEP: 5,
  PLAYER_JUMP_FORCE: 15,
  PLAYER_MOVE_SPEED: 0.15,
  SWIPE_THRESHOLD: 50
};