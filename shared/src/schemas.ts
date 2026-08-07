/**
 * Zod Schemas for Runtime Validation
 * 
 * These schemas provide runtime validation for JSON data loaded from world files.
 * TypeScript types disappear at runtime, so we use Zod to validate incoming data.
 * 
 * The schemas are kept in sync with the TypeScript interfaces using zod's inference.
 */

import { z } from 'zod';

/**
 * Schema for Vector3Data - a plain 3D vector for JSON serialization.
 */
export const Vector3DataSchema = z.object({
  x: z.number(),
  y: z.number(),
  z: z.number(),
});

/**
 * Schema for InteractionOption.
 */
export const InteractionOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
});

/**
 * Schema for ObjectDefinition.
 */
export const ObjectDefinitionSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  description: z.string().optional(),
  model: z.string(),
  interactable: z.boolean(),
  interactions: z.array(InteractionOptionSchema),
  walkable: z.boolean(),
  solid: z.boolean(),
});

/**
 * Schema for EquipmentSlot type.
 */
export const EquipmentSlotSchema = z.enum([
  'head',
  'neck',
  'body',
  'legs',
  'hands',
  'feet',
  'weapon',
  'shield',
  'ring',
  'ammo',
]);

/**
 * Schema for ItemDefinition.
 */
export const ItemDefinitionSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  description: z.string().optional(),
  icon: z.string(),
  stackable: z.boolean(),
  tradeable: z.boolean(),
  equipable: z.boolean(),
  equipmentSlot: EquipmentSlotSchema.optional(),
});

/**
 * Schema for NPCDefinition.
 */
export const NPCDefinitionSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  description: z.string().optional(),
  model: z.string(),
  interactable: z.boolean(),
  interactions: z.array(InteractionOptionSchema),
});

/**
 * Schema for WorldObject instance.
 */
export const WorldObjectSchema = z.object({
  instanceId: z.string(),
  definitionId: z.string(),
  definitionType: z.enum(['object', 'npc', 'item']),
  position: Vector3DataSchema,
  rotation: Vector3DataSchema,
  scale: Vector3DataSchema,
});

/**
 * Schema for WorldData - the root structure of world.json files.
 */
export const WorldDataSchema = z.object({
  version: z.number(),
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  objects: z.array(WorldObjectSchema),
  spawnPoint: Vector3DataSchema.optional(),
});

// Export inferred TypeScript types from schemas
// This ensures types and schemas stay in sync
export type Vector3Data = z.infer<typeof Vector3DataSchema>;
export type InteractionOption = z.infer<typeof InteractionOptionSchema>;
export type ObjectDefinition = z.infer<typeof ObjectDefinitionSchema>;
export type EquipmentSlot = z.infer<typeof EquipmentSlotSchema>;
export type ItemDefinition = z.infer<typeof ItemDefinitionSchema>;
export type NPCDefinition = z.infer<typeof NPCDefinitionSchema>;
export type WorldObject = z.infer<typeof WorldObjectSchema>;
export type WorldData = z.infer<typeof WorldDataSchema>;
