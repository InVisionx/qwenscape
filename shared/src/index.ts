/**
 * Shared Data Model and World Format
 * 
 * This module defines the core data structures for the RPG world.
 * Key principle: SEPARATE DEFINITION from INSTANCE
 * 
 * - Definitions (ObjectDefinition, ItemDefinition, NPCDefinition) describe WHAT something IS
 * - Instances (WorldObject) describe WHERE a particular object EXISTS in the world
 * 
 * All data structures are plain JSON-serializable objects.
 * No Three.js types are used here to ensure compatibility with Node.js server.
 */

// Re-export type definitions (single source of truth)
export * from './types/world';
export * from './types/definitions';

// Re-export Zod schemas for runtime validation
export {
  Vector3DataSchema,
  InteractionOptionSchema,
  ObjectDefinitionSchema,
  EquipmentSlotSchema,
  ItemDefinitionSchema,
  NPCDefinitionSchema,
  WorldObjectSchema,
  WorldDataSchema,
} from './schemas';

// Re-export registry
export * from './registry/DefinitionRegistry';
export * from './registry/defaultDefinitions';

// Export world loader utility
export { loadWorldData } from './worldLoader';
