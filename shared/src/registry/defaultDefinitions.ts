/**
 * Default Definitions
 * 
 * Registers the default set of definitions for the game.
 * These definitions are referenced by WorldObject instances via definitionId.
 */

import { ObjectDefinition, NPCDefinition } from '../types/definitions';
import { ObjectDefinitionRegistry, NPCDefinitionRegistry } from './DefinitionRegistry';

/**
 * Default object definitions for the RPG world.
 * Each definition describes WHAT an object IS, not WHERE it exists.
 */
export const defaultObjectDefinitions: ObjectDefinition[] = [
  {
    id: 'oak_tree',
    displayName: 'Oak Tree',
    description: 'A sturdy oak tree that can be chopped for wood.',
    model: 'models/environment/oak_tree.glb',
    interactable: true,
    interactions: [
      { id: 'chop', label: 'Chop' },
      { id: 'examine', label: 'Examine' },
    ],
    walkable: false,
    solid: true,
  },
  {
    id: 'granite_rock',
    displayName: 'Granite Rock',
    description: 'A large granite boulder containing valuable ores.',
    model: 'models/environment/granite_rock.glb',
    interactable: true,
    interactions: [
      { id: 'mine', label: 'Mine' },
      { id: 'examine', label: 'Examine' },
    ],
    walkable: false,
    solid: true,
  },
];

/**
 * Default NPC definitions for the RPG world.
 */
export const defaultNPCDefinitions: NPCDefinition[] = [
  {
    id: 'guard_npc',
    displayName: 'Village Guard',
    description: 'A guard protecting the village.',
    model: 'models/npcs/guard.glb',
    interactable: true,
    interactions: [
      { id: 'talk-to', label: 'Talk-to' },
      { id: 'examine', label: 'Examine' },
    ],
  },
];

/**
 * Register all default object definitions into the provided registry.
 */
export function registerDefaultObjectDefinitions(registry: ObjectDefinitionRegistry): void {
  for (const definition of defaultObjectDefinitions) {
    registry.register(definition);
  }
}

/**
 * Register all default NPC definitions into the provided registry.
 */
export function registerDefaultNPCDefinitions(registry: NPCDefinitionRegistry): void {
  for (const definition of defaultNPCDefinitions) {
    registry.register(definition);
  }
}
