/**
 * Definition Registry
 * 
 * Provides a centralized registry for looking up game definitions by ID.
 * This is pure data - no browser-specific code, no Three.js dependencies.
 * 
 * Used by: client, editor, server
 */

import { ObjectDefinition, NPCDefinition, ItemDefinition } from '../types/definitions';

/**
 * Registry for ObjectDefinitions (trees, rocks, buildings, etc.)
 */
export class ObjectDefinitionRegistry {
  private definitions: Map<string, ObjectDefinition> = new Map();

  /**
   * Register an object definition
   */
  register(definition: ObjectDefinition): void {
    if (this.definitions.has(definition.id)) {
      // eslint-disable-next-line no-console
      console.warn(`ObjectDefinition with id "${definition.id}" already registered. Overwriting.`);
    }
    this.definitions.set(definition.id, definition);
  }

  /**
   * Get an object definition by ID
   * @throws Error if definition not found
   */
  get(id: string): ObjectDefinition {
    const definition = this.definitions.get(id);
    if (!definition) {
      throw new Error(`ObjectDefinition not found: ${id}`);
    }
    return definition;
  }

  /**
   * Check if a definition exists
   */
  has(id: string): boolean {
    return this.definitions.has(id);
  }

  /**
   * Get all registered definitions
   */
  getAll(): ObjectDefinition[] {
    return Array.from(this.definitions.values());
  }

  /**
   * Get the count of registered definitions
   */
  size(): number {
    return this.definitions.size;
  }

  /**
   * Clear all definitions (useful for testing/hot-reload)
   */
  clear(): void {
    this.definitions.clear();
  }
}

/**
 * Registry for NPCDefinitions
 */
export class NPCDefinitionRegistry {
  private definitions: Map<string, NPCDefinition> = new Map();

  register(definition: NPCDefinition): void {
    if (this.definitions.has(definition.id)) {
      // eslint-disable-next-line no-console
      console.warn(`NPCDefinition with id "${definition.id}" already registered. Overwriting.`);
    }
    this.definitions.set(definition.id, definition);
  }

  get(id: string): NPCDefinition {
    const definition = this.definitions.get(id);
    if (!definition) {
      throw new Error(`NPCDefinition not found: ${id}`);
    }
    return definition;
  }

  has(id: string): boolean {
    return this.definitions.has(id);
  }

  getAll(): NPCDefinition[] {
    return Array.from(this.definitions.values());
  }

  size(): number {
    return this.definitions.size;
  }

  clear(): void {
    this.definitions.clear();
  }
}

/**
 * Registry for ItemDefinitions
 */
export class ItemDefinitionRegistry {
  private definitions: Map<string, ItemDefinition> = new Map();

  register(definition: ItemDefinition): void {
    if (this.definitions.has(definition.id)) {
      // eslint-disable-next-line no-console
      console.warn(`ItemDefinition with id "${definition.id}" already registered. Overwriting.`);
    }
    this.definitions.set(definition.id, definition);
  }

  get(id: string): ItemDefinition {
    const definition = this.definitions.get(id);
    if (!definition) {
      throw new Error(`ItemDefinition not found: ${id}`);
    }
    return definition;
  }

  has(id: string): boolean {
    return this.definitions.has(id);
  }

  getAll(): ItemDefinition[] {
    return Array.from(this.definitions.values());
  }

  size(): number {
    return this.definitions.size;
  }

  clear(): void {
    this.definitions.clear();
  }
}

/**
 * Combined registry manager for all definition types
 */
export class DefinitionRegistry {
  public readonly objects = new ObjectDefinitionRegistry();
  public readonly npcs = new NPCDefinitionRegistry();
  public readonly items = new ItemDefinitionRegistry();

  /**
   * Get a definition by type and ID
   */
  get(type: 'object' | 'npc' | 'item', id: string): ObjectDefinition | NPCDefinition | ItemDefinition {
    switch (type) {
      case 'object':
        return this.objects.get(id);
      case 'npc':
        return this.npcs.get(id);
      case 'item':
        return this.items.get(id);
    }
  }

  /**
   * Check if a definition exists by type and ID
   */
  has(type: 'object' | 'npc' | 'item', id: string): boolean {
    switch (type) {
      case 'object':
        return this.objects.has(id);
      case 'npc':
        return this.npcs.has(id);
      case 'item':
        return this.items.has(id);
    }
  }

  /**
   * Clear all registries
   */
  clear(): void {
    this.objects.clear();
    this.npcs.clear();
    this.items.clear();
  }
}

// Export a default singleton instance for convenience
export const defaultDefinitionRegistry = new DefinitionRegistry();
