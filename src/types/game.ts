import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export interface GameState {
  isGameOver: boolean;
  score: number;
  gameSpeed: number;
  currentLane: number;
  isPlaying: boolean;
}

export interface GameControls {
  ArrowLeft: boolean;
  ArrowRight: boolean;
  ArrowUp: boolean;
  Space: boolean;
  KeyA: boolean;
  KeyD: boolean;
  KeyW: boolean;
}

export interface GameObjects {
  playerBody: CANNON.Body | null;
  playerMesh: THREE.Mesh | null;
  groundBodies: Array<{ mesh: THREE.Mesh; body: CANNON.Body }>;
  obstacleBodies: CANNON.Body[];
  obstacleMeshes: THREE.Mesh[];
}

export interface GameScene {
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  renderer: THREE.WebGLRenderer | null;
  world: CANNON.World | null;
}

export interface TouchState {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}