/**
 * Placeholder Model Factory
 * 
 * Creates simple Three.js geometry as fallback when GLB models are not available.
 * This allows development to continue without requiring actual asset files.
 */

import * as THREE from 'three';

/**
 * Creates placeholder geometry based on object type
 * 
 * @param definitionId - The ID of the definition to create a placeholder for
 * @returns A Three.js Object3D with simple geometry
 */
export function createPlaceholder(definitionId: string): THREE.Object3D {
  const group = new THREE.Group();
  
  // Create different placeholder shapes based on definition ID
  if (definitionId.includes('tree')) {
    group.add(createTreePlaceholder());
  } else if (definitionId.includes('rock')) {
    group.add(createRockPlaceholder());
  } else if (definitionId.includes('guard') || definitionId.includes('npc')) {
    group.add(createNPCPlaceholder());
  } else {
    // Default placeholder
    group.add(createDefaultPlaceholder());
  }
  
  group.name = `placeholder_${definitionId}`;
  return group;
}

/**
 * Create a tree placeholder (cylinder trunk + cone foliage)
 */
function createTreePlaceholder(): THREE.Object3D {
  const group = new THREE.Group();
  
  // Trunk
  const trunkGeometry = new THREE.CylinderGeometry(0.2, 0.3, 1.5, 8);
  const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
  const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
  trunk.position.y = 0.75;
  trunk.castShadow = true;
  group.add(trunk);
  
  // Foliage
  const foliageGeometry = new THREE.ConeGeometry(1, 2, 8);
  const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 });
  const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
  foliage.position.y = 2.5;
  foliage.castShadow = true;
  group.add(foliage);
  
  return group;
}

/**
 * Create a rock placeholder (irregular sphere)
 */
function createRockPlaceholder(): THREE.Object3D {
  const geometry = new THREE.DodecahedronGeometry(0.8, 0);
  const material = new THREE.MeshStandardMaterial({ color: 0x808080 });
  const rock = new THREE.Mesh(geometry, material);
  rock.position.y = 0.4;
  rock.castShadow = true;
  
  // Slightly rotate for variety
  rock.rotation.set(Math.random() * 0.5, Math.random() * 0.5, Math.random() * 0.5);
  
  return rock;
}

/**
 * Create an NPC placeholder (simple humanoid)
 */
function createNPCPlaceholder(): THREE.Object3D {
  const group = new THREE.Group();
  
  // Body
  const bodyGeometry = new THREE.CapsuleGeometry(0.3, 0.8, 4, 8);
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x4169E1 });
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.y = 0.7;
  body.castShadow = true;
  group.add(body);
  
  // Head
  const headGeometry = new THREE.SphereGeometry(0.25, 8, 8);
  const headMaterial = new THREE.MeshStandardMaterial({ color: 0xFFDBAC });
  const head = new THREE.Mesh(headGeometry, headMaterial);
  head.position.y = 1.5;
  head.castShadow = true;
  group.add(head);
  
  return group;
}

/**
 * Create a default placeholder (simple box)
 */
function createDefaultPlaceholder(): THREE.Object3D {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshStandardMaterial({ color: 0xFFA500 });
  const box = new THREE.Mesh(geometry, material);
  box.position.y = 0.5;
  box.castShadow = true;
  
  return box;
}
