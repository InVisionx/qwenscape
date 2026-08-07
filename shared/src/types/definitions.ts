/**
 * Definition Types
 * 
 * These types define WHAT game objects ARE, not where they exist.
 * Definitions are referenced by WorldObject instances via definitionId.
 * 
 * Key principle: Definitions contain gameplay data, instances contain placement data.
 */

/**
 * An available interaction option that can be performed on an object or NPC.
 * Examples: "Chop", "Mine", "Talk-to", "Attack", "Open", "Craft"
 */
export interface InteractionOption {
  /** Machine-readable identifier for this action */
  id: string;
  
  /** Human-readable label shown in UI */
  label: string;
}

/**
 * Definition for a placeable world object (trees, rocks, buildings, etc.)
 * This describes WHAT an oak tree IS, not WHERE a specific oak tree is placed.
 */
export interface ObjectDefinition {
  /** Unique identifier used by WorldObject.definitionId */
  id: string;
  
  /** Display name shown to players */
  displayName: string;
  
  /** Optional description for editor/debug use */
  description?: string;
  
  /** Path to the GLB model file relative to assets/ */
  model: string;
  
  /** Whether this object can be interacted with */
  interactable: boolean;
  
  /** Available interaction options (e.g., ["chop", "examine"]) */
  interactions: InteractionOption[];
  
  /** Whether players can walk through this object */
  walkable: boolean;
  
  /** Whether this object blocks movement/collisions */
  solid: boolean;
}

/**
 * Definition for an item that can be picked up, traded, or equipped.
 */
export interface ItemDefinition {
  /** Unique identifier used by references */
  id: string;
  
  /** Display name shown to players */
  displayName: string;
  
  /** Optional description shown in tooltips */
  description?: string;
  
  /** Path to the icon image relative to assets/ */
  icon: string;
  
  /** Whether multiple units of this item can stack in one inventory slot */
  stackable: boolean;
  
  /** Whether this item can be traded between players */
  tradeable: boolean;
  
  /** Whether this item can be equipped */
  equipable: boolean;
  
  /** Equipment slot if equipable (undefined if not equipable) */
  equipmentSlot?: EquipmentSlot;
}

/**
 * Equipment slot types for equippable items.
 */
export type EquipmentSlot =
  | 'head'
  | 'neck'
  | 'body'
  | 'legs'
  | 'hands'
  | 'feet'
  | 'weapon'
  | 'shield'
  | 'ring'
  | 'ammo';

/**
 * Definition for an NPC (Non-Player Character).
 * Contains only foundational fields - no AI, combat stats, or drops yet.
 */
export interface NPCDefinition {
  /** Unique identifier used by WorldObject.definitionId */
  id: string;
  
  /** Display name shown to players */
  displayName: string;
  
  /** Optional description for editor/debug use */
  description?: string;
  
  /** Path to the GLB model file relative to assets/ */
  model: string;
  
  /** Whether this NPC can be interacted with */
  interactable: boolean;
  
  /** Available interaction options (e.g., ["talk-to", "attack", "examine"]) */
  interactions: InteractionOption[];
}
