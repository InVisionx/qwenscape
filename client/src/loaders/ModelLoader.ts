/**
 * Model Loader Service
 * 
 * Handles loading GLB/GLTF models with caching support.
 * Each model is loaded once and cloned for multiple instances.
 */

import * as THREE from 'three';
import { GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

/**
 * Result of a model load operation
 */
export interface LoadedModel {
  /** The source GLTF asset (cached) */
  source: GLTF;
  /** A cloned Object3D ready to be added to the scene */
  object: THREE.Object3D;
}

/**
 * Model Loader with caching support
 * 
 * Loads GLB/GLTF assets and caches them to avoid redundant HTTP requests.
 * When the same model is requested multiple times, it returns clones of the cached asset.
 */
export class ModelLoader {
  private gltfLoader: GLTFLoader;
  private cache: Map<string, Promise<GLTF>> = new Map();
  private basePath: string;

  /**
   * @param basePath - Base URL path for asset loading (e.g., '/assets/')
   */
  constructor(basePath: string = '/assets/') {
    this.gltfLoader = new GLTFLoader();
    this.basePath = basePath.endsWith('/') ? basePath : `${basePath}/`;
  }

  /**
   * Load a model and return a cloned instance
   * 
   * @param modelPath - Path to the GLB/GLTF file relative to basePath
   * @returns A LoadedModel containing the source and a cloned object
   * @throws Error if the model fails to load
   */
  async load(modelPath: string): Promise<LoadedModel> {
    const fullPath = `${this.basePath}${modelPath}`;

    // Check cache first
    let loadPromise = this.cache.get(fullPath);

    if (!loadPromise) {
      // Start loading and cache the promise
      loadPromise = this.loadGLTF(fullPath);
      this.cache.set(fullPath, loadPromise);
    }

    try {
      const gltf = await loadPromise;
      
      // Clone the model for this instance
      const clonedObject = this.cloneGLTF(gltf);
      
      return {
        source: gltf,
        object: clonedObject,
      };
    } catch (error) {
      throw new Error(`Failed to load model "${modelPath}": ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Internal method to load a GLTF file
   */
  private loadGLTF(path: string): Promise<GLTF> {
    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        path,
        (gltf) => resolve(gltf),
        undefined, // Progress callback (optional)
        (error) => reject(error)
      );
    });
  }

  /**
   * Clone a GLTF asset properly handling skeletons
   * 
   * Uses SkeletonUtils.clone for skinned meshes to properly handle bone hierarchies.
   * For static objects, uses standard Three.js clone.
   */
  private cloneGLTF(gltf: GLTF): THREE.Object3D {
    const scene = gltf.scene;
    
    // Check if the model has skinned meshes (animated characters)
    let hasSkinnedMeshes = false;
    scene.traverse((child) => {
      if (child.type === 'SkinnedMesh') {
        hasSkinnedMeshes = true;
      }
    });

    let clonedScene: THREE.Object3D;
    
    if (hasSkinnedMeshes) {
      // Use SkeletonUtils for animated models
      clonedScene = cloneSkeleton(scene);
    } else {
      // Standard clone for static objects
      clonedScene = scene.clone();
    }

    // Ensure the clone has a unique name
    clonedScene.name = `${scene.name}_instance_${Math.random().toString(36).substring(7)}`;
    
    return clonedScene;
  }

  /**
   * Check if a model is already cached
   */
  isCached(modelPath: string): boolean {
    const fullPath = `${this.basePath}${modelPath}`;
    return this.cache.has(fullPath);
  }

  /**
   * Get the number of cached models
   */
  getCacheSize(): number {
    return this.cache.size;
  }

  /**
   * Clear the model cache (useful for development/hot-reload)
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Preload multiple models
   * 
   * @param modelPaths - Array of model paths to preload
   * @returns Promise that resolves when all models are loaded
   */
  async preload(modelPaths: string[]): Promise<void> {
    await Promise.all(modelPaths.map((path) => this.load(path)));
  }
}
