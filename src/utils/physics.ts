import * as CANNON from 'cannon-es';

export const initPhysics = () => {
  const world = new CANNON.World();
  world.gravity.set(0, -20, 0);
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.solver.iterations = 10;

  // Create materials
  const groundMaterial = new CANNON.Material('groundMaterial');
  const playerMaterial = new CANNON.Material('playerMaterial');
  const obstacleMaterial = new CANNON.Material('obstacleMaterial');

  // Define contact materials
  const groundPlayerCM = new CANNON.ContactMaterial(groundMaterial, playerMaterial, {
    friction: 0.1,
    restitution: 0.0,
    contactEquationStiffness: 1e8,
    contactEquationRelaxation: 3
  });
  world.addContactMaterial(groundPlayerCM);

  const playerObstacleCM = new CANNON.ContactMaterial(playerMaterial, obstacleMaterial, {
    friction: 0.0,
    restitution: 0.0,
    contactEquationStiffness: 1e8,
    contactEquationRelaxation: 3
  });
  world.addContactMaterial(playerObstacleCM);

  return { 
    world, 
    materials: { 
      ground: groundMaterial, 
      player: playerMaterial, 
      obstacle: obstacleMaterial 
    } 
  };
};