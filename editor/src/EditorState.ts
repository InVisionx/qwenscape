/**
 * Editor State Management
 * 
 * Manages the in-memory world data and provides undo/redo functionality.
 * Uses snapshot-based history for reliable state restoration.
 */

import { WorldData, WorldObject, Vector3Data } from 'shared';

export class EditorState {
  private worldData: WorldData;
  private undoStack: WorldData[] = [];
  private redoStack: WorldData[] = [];
  private readonly MAX_HISTORY = 50;
  private dirtyFlag = false;
  private onDirtyChangeCallback?: (isDirty: boolean) => void;

  constructor() {
    this.worldData = this.createEmptyWorld();
  }

  private createEmptyWorld(): WorldData {
    return {
      version: 1,
      id: 'untitled-world',
      name: 'Untitled World',
      objects: [],
    };
  }

  public getWorldData(): WorldData {
    return this.worldData;
  }

  public setDirty(dirty: boolean) {
    this.dirtyFlag = dirty;
    if (this.onDirtyChangeCallback) {
      this.onDirtyChangeCallback(dirty);
    }
  }

  public isDirty(): boolean {
    return this.dirtyFlag;
  }

  public onDirtyChange(callback: (isDirty: boolean) => void) {
    this.onDirtyChangeCallback = callback;
  }

  /**
   * Create a new empty world, clearing history
   */
  public newWorld() {
    this.clearHistory();
    this.worldData = this.createEmptyWorld();
    this.setDirty(false);
  }

  /**
   * Load a world from external data, clearing history
   */
  public loadWorld(data: WorldData) {
    this.clearHistory();
    this.worldData = data;
    this.setDirty(false);
  }

  /**
   * Update world metadata (id and name)
   */
  public updateMetadata(id: string, name: string) {
    this.captureSnapshot();
    this.worldData.id = id;
    this.worldData.name = name;
    this.setDirty(true);
  }

  /**
   * Add a new object to the world
   */
  public addObject(obj: WorldObject) {
    this.captureSnapshot();
    this.worldData.objects.push(obj);
    this.setDirty(true);
  }

  /**
   * Remove an object by instance ID
   * @returns true if object was found and removed
   */
  public removeObject(instanceId: string): boolean {
    const index = this.worldData.objects.findIndex((o) => o.instanceId === instanceId);
    if (index !== -1) {
      this.captureSnapshot();
      this.worldData.objects.splice(index, 1);
      this.setDirty(true);
      return true;
    }
    return false;
  }

  /**
   * Duplicate an existing object with a new unique instance ID
   */
  public duplicateObject(instanceId: string): WorldObject | null {
    const original = this.worldData.objects.find((o) => o.instanceId === instanceId);
    if (!original) return null;

    this.captureSnapshot();

    // Generate new unique ID
    const newInstanceId = this.getNextInstanceId(original.definitionId);

    // Create duplicate with offset position
    const duplicate: WorldObject = {
      ...original,
      instanceId: newInstanceId,
      position: {
        x: original.position.x + 1,
        y: original.position.y,
        z: original.position.z,
      },
    };

    this.worldData.objects.push(duplicate);
    this.setDirty(true);

    return duplicate;
  }

  /**
   * Update an object's transform
   */
  public updateObjectTransform(
    instanceId: string,
    position: Vector3Data,
    rotation: Vector3Data,
    scale: Vector3Data
  ) {
    const obj = this.worldData.objects.find((o) => o.instanceId === instanceId);
    if (obj) {
      obj.position = { ...position };
      obj.rotation = { ...rotation };
      obj.scale = { ...scale };
      this.setDirty(true);
    }
  }

  /**
   * Capture current state for undo (call before mutations)
   */
  public captureSnapshot() {
    try {
      const snapshot = structuredClone(this.worldData);
      this.undoStack.push(snapshot);
      if (this.undoStack.length > this.MAX_HISTORY) {
        this.undoStack.shift();
      }
      this.redoStack = [];
    } catch (e) {
      console.warn('Failed to capture undo snapshot', e);
    }
  }

  /**
   * Prepare for transform operation (capture state at drag start)
   */
  public prepareForTransform() {
    const snapshot = structuredClone(this.worldData);
    this.undoStack.push(snapshot);
    if (this.undoStack.length > this.MAX_HISTORY) {
      this.undoStack.shift();
    }
    this.redoStack = [];
  }

  /**
   * Finalize transform operation (mark dirty after drag ends)
   */
  public finalizeTransform() {
    this.setDirty(true);
  }

  /**
   * Undo the last action
   * @returns true if undo was successful
   */
  public undo(): boolean {
    if (this.undoStack.length === 0) return false;

    const current = structuredClone(this.worldData);
    const previous = this.undoStack.pop()!;

    this.redoStack.push(current);
    this.worldData = previous;
    this.setDirty(true);

    return true;
  }

  /**
   * Redo a previously undone action
   * @returns true if redo was successful
   */
  public redo(): boolean {
    if (this.redoStack.length === 0) return false;

    const current = structuredClone(this.worldData);
    const next = this.redoStack.pop()!;

    this.undoStack.push(current);
    this.worldData = next;
    this.setDirty(true);

    return true;
  }

  /**
   * Clear undo/redo history
   */
  public clearHistory() {
    this.undoStack = [];
    this.redoStack = [];
  }

  /**
   * Check if undo is available
   */
  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  /**
   * Check if redo is available
   */
  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  /**
   * Get the next unique instance ID for a definition
   * Ensures no collisions with existing IDs
   */
  public getNextInstanceId(definitionId: string): string {
    // Find all existing IDs for this definition
    const existingIds = this.worldData.objects
      .filter((o) => o.definitionId === definitionId)
      .map((o) => o.instanceId);

    // Extract numbers if they follow pattern definitionId_NNN
    const numbers = existingIds
      .map((id) => {
        const match = id.match(new RegExp(`^${definitionId}_(\\d+)$`));
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter((n) => !isNaN(n));

    const nextNum = numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
    return `${definitionId}_${nextNum.toString().padStart(3, '0')}`;
  }
}
