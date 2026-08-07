/**
 * World Loader
 * 
 * Loads world JSON files, validates them, resolves definitions,
 * loads models, and creates Three.js object instances.
 */

import * as THREE from 'three';
import { WorldData, WorldObject, DefinitionRegistry } from 'shared';
import { loadWorldData } from 'shared';
import { ModelLoader } from './ModelLoader';
import { createPlaceholder } from './PlaceholderFactory';

/**
 * Statistics about a loaded world
 */
export interface WorldLoadStats {
  /** Total number of objects in the world */
  totalObjects: number;
  /** Number of unique models loaded */
  uniqueModelsLoaded: number;
  /** Number of placeholders used */
  placeholdersUsed: number;
  /** Any errors encountered during loading */
  errors: string[];
}

/**
 * World Loader - handles loading world data and creating scene objects
 */
export class WorldLoader {
  private modelLoader: ModelLoader;
  private definitionRegistry: DefinitionRegistry;
  private usePlaceholders: boolean;

  /**
   * @param modelLoader - The model loader service for loading GLB assets
   * @param definitionRegistry - Registry containing object/NPC definitions
   * @param usePlaceholders - If true, use placeholder geometry when models fail to load
   */
  constructor(
    modelLoader: ModelLoader,
    definitionRegistry: DefinitionRegistry,
    usePlaceholders: boolean = true
  ) {
    this.modelLoader = modelLoader;
    this.definitionRegistry = definitionRegistry;
    this.usePlaceholders = usePlaceholders;
  }

  /**
   * Load a world from a JSON file URL
   * 
   * @param worldUrl - URL to the world JSON file
   * @param worldRoot - Three.js Group to add all world objects to
   * @returns Statistics about the loaded world
   */
  async loadFromUrl(worldUrl: string, worldRoot: THREE.Group): Promise<WorldLoadStats> {
    const response = await fetch(worldUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch world file: ${worldUrl} (${response.status} ${response.statusText})`);
    }

    const jsonContent = await response.text();
    return this.loadFromString(jsonContent, worldRoot);
  }

  /**
   * Load a world from a JSON string
   * 
   * @param jsonString - The world JSON as a string
   * @param worldRoot - Three.js Group to add all world objects to
   * @returns Statistics about the loaded world
   */
  async loadFromString(jsonString: string, worldRoot: THREE.Group): Promise<WorldLoadStats> {
    // Validate the world data
    const worldData: WorldData = loadWorldData(jsonString);
    
    console.log(`Loaded world: ${worldData.name} (ID: ${worldData.id}, Version: ${worldData.version})`);
    
    // Clear existing objects from the world root
    while (worldRoot.children.length > 0) {
      const child = worldRoot.children[0];
      worldRoot.remove(child);
      // Dispose of geometries and materials to prevent memory leaks
      this.disposeObject(child);
    }

    const stats: WorldLoadStats = {
      totalObjects: worldData.objects.length,
      uniqueModelsLoaded: 0,
      placeholdersUsed: 0,
      errors: [],
    };

    const loadedModels = new Map<string, THREE.Object3D>();
    const cachedSourcePaths = new Set<string>();

    // Process each object instance
    for (const worldObject of worldData.objects) {
      try {
        const object3D = await this.createWorldObjectInstance(
          worldObject,
          loadedModels,
          cachedSourcePaths
        );
        
        if (object3D) {
          worldRoot.add(object3D);
        }
      } catch (error) {
        const errorMessage = `Failed to create object "${worldObject.instanceId}" (${worldObject.definitionId}): ${error instanceof Error ? error.message : String(error)}`;
        console.error(errorMessage);
        stats.errors.push(errorMessage);
      }
    }

    stats.uniqueModelsLoaded = cachedSourcePaths.size;
    
    console.log(`World objects: ${stats.totalObjects}`);
    console.log(`Unique models loaded: ${stats.uniqueModelsLoaded}`);
    if (stats.placeholdersUsed > 0) {
      console.log(`Placeholders used: ${stats.placeholdersUsed}`);
    }
    if (stats.errors.length > 0) {
      console.warn(`Errors during world load: ${stats.errors.length}`);
    }

    return stats;
  }

  /**
   * Create a Three.js object for a single world object instance
   */
  private async createWorldObjectInstance(
    worldObject: WorldObject,
    loadedModels: Map<string, THREE.Object3D>,
    cachedSourcePaths: Set<string>
  ): Promise<THREE.Object3D | null> {
    const { definitionId, definitionType, instanceId, position, rotation, scale } = worldObject;

    // Get the definition from registry
    let modelPath: string;
    try {
      const definition = this.definitionRegistry.get(definitionType, definitionId);
      modelPath = definition.model;
    } catch (error) {
      throw new Error(`Definition not found: ${definitionType}/${definitionId}`);
    }

    let object3D: THREE.Object3D;
    let isPlaceholder = false;

    // Try to load the model
    try {
      // Check if we already have this model loaded
      if (loadedModels.has(modelPath)) {
        // Clone the existing model
        const sourceModel = loadedModels.get(modelPath)!;
        object3D = sourceModel.clone();
      } else {
        // Load the model fresh
        const loadedModel = await this.modelLoader.load(modelPath);
        object3D = loadedModel.object;
        loadedModels.set(modelPath, object3D);
        cachedSourcePaths.add(modelPath);
      }
    } catch (error) {
      // Model loading failed
      if (this.usePlaceholders) {
        console.warn(`Model "${modelPath}" not found, using placeholder for ${definitionId}`);
        object3D = createPlaceholder(definitionId);
        isPlaceholder = true;
      } else {
        throw error;
      }
    }

    if (isPlaceholder) {
      // Track placeholder usage
    }

    // Apply transforms
    object3D.position.set(position.x, position.y, position.z);
    
    // Rotation values are in degrees in the JSON, convert to radians
    object3D.rotation.set(
      THREE.MathUtils.degToRad(rotation.x),
      THREE.MathUtils.degToRad(rotation.y),
      THREE.MathUtils.degToRad(rotation.z)
    );
    
    object3D.scale.set(scale.x, scale.y, scale.z);

    // Store metadata for identification
    object3D.userData.instanceId = instanceId;
    object3D.userData.definitionId = definitionId;
    object3D.userData.definitionType = definitionType;
    object3D.userData.isPlaceholder = isPlaceholder;

    // Enable shadows
    object3D.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    return object3D;
  }

  /**
   * Dispose of Three.js resources to prevent memory leaks
   */
  private disposeObject(object: THREE.Object3D): void {
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((mat) => mat.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }
}
