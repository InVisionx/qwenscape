/**
 * World Data Types
 * 
 * These types define the structure of world files exported by the editor.
 * World files contain instances of objects placed in the world, not definitions.
 */

import { InteractionOption } from './definitions';

/**
 * A 3D vector using plain serializable values.
 * Used for position, rotation, and scale in world data.
 * NOT a Three.js Vector3 - must be plain JSON-serializable.
 */
export interface Vector3Data {
  x: number;
  y: number;
  z: number;
}

/**
 * A placed object instance in the world.
 * This is an INSTANCE, not a definition.
 * It references a definition by ID and specifies where it exists.
 */
export interface WorldObject {
  /** Unique identifier for this specific instance in the world */
  instanceId: string;
  
  /** References an ObjectDefinition, NPCDefinition, or ItemDefinition by ID */
  definitionId: string;
  
  /** The type of definition being referenced */
  definitionType: 'object' | 'npc' | 'item';
  
  /** Position in world space */
  position: Vector3Data;
  
  /** Rotation in Euler angles (degrees) */
  rotation: Vector3Data;
  
  /** Scale multiplier (1 = original size) */
  scale: Vector3Data;
}

/**
 * Complete world data structure exported by the editor.
 * This is the root structure of any world.json file.
 */
export interface WorldData {
  /** Format version for migration support */
  version: number;
  
  /** Unique identifier for this world */
  id: string;
  
  /** Human-readable name displayed to players */
  name: string;
  
  /** Optional description for editor use */
  description?: string;
  
  /** All placed object instances in this world */
  objects: WorldObject[];
  
  /** Optional default spawn point for players entering this world */
  spawnPoint?: Vector3Data;
}
