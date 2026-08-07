/**
 * Editor UI Manager
 * 
 * Handles the editor toolbar, asset palette, inspector, and status area.
 */

import { ObjectDefinition } from 'shared';
import { EditorState } from './EditorState';

export interface EditorUIConfig {
  onNewWorld: () => void;
  onLoadWorld: () => void;
  onSaveWorld: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onSetTransformMode: (mode: 'translate' | 'rotate') => void;
  onToggleSnap: (enabled: boolean, gridSize: number) => void;
  onAssetSelect: (definitionId: string) => void;
  onMetadataChange: (id: string, name: string) => void;
}

export class EditorUI {
  private state: EditorState;
  private config: EditorUIConfig;
  private currentTransformMode: 'translate' | 'rotate' = 'translate';
  private snapEnabled = false;
  private snapGridSize = 1;
  private selectedAssetId: string | null = null;

  constructor(state: EditorState, config: EditorUIConfig) {
    this.state = state;
    this.config = config;
  }

  /**
   * Initialize the UI elements
   */
  public init(): void {
    this.createToolbar();
    this.createAssetPalette();
    this.createInspector();
    this.createStatusArea();
    this.setupKeyboardShortcuts();
    
    // Subscribe to dirty state changes
    this.state.onDirtyChange((isDirty) => this.updateWindowTitle(isDirty));
  }

  /**
   * Create the main toolbar
   */
  private createToolbar(): void {
    const toolbar = document.createElement('div');
    toolbar.id = 'editor-toolbar';
    toolbar.className = 'toolbar';
    toolbar.innerHTML = `
      <div class="toolbar-group">
        <button id="btn-new" title="New World">New</button>
        <button id="btn-load" title="Load World">Load</button>
        <button id="btn-save" title="Export World">Save</button>
      </div>
      <div class="toolbar-group">
        <button id="btn-undo" title="Undo (Ctrl+Z)" disabled>↶ Undo</button>
        <button id="btn-redo" title="Redo (Ctrl+Y)" disabled>↷ Redo</button>
      </div>
      <div class="toolbar-group">
        <button id="btn-delete" title="Delete Selected (Del)" disabled>Delete</button>
        <button id="btn-duplicate" title="Duplicate (Ctrl+D)" disabled>Duplicate</button>
      </div>
      <div class="toolbar-group">
        <button id="btn-translate" class="active" title="Translate (W)">Move</button>
        <button id="btn-rotate" title="Rotate (E)">Rotate</button>
      </div>
      <div class="toolbar-group">
        <label>
          <input type="checkbox" id="chk-snap"> Snap
        </label>
        <input type="number" id="inp-snap-size" value="1" step="0.5" min="0.1" style="width: 50px;">
      </div>
      <div class="toolbar-group world-info">
        <span id="world-name-display">Untitled World</span>
        <span id="object-count">(0 objects)</span>
      </div>
    `;

    document.body.insertBefore(toolbar, document.body.firstChild);

    // Setup button handlers
    toolbar.querySelector('#btn-new')?.addEventListener('click', () => this.config.onNewWorld());
    toolbar.querySelector('#btn-load')?.addEventListener('click', () => this.config.onLoadWorld());
    toolbar.querySelector('#btn-save')?.addEventListener('click', () => this.config.onSaveWorld());
    toolbar.querySelector('#btn-undo')?.addEventListener('click', () => this.config.onUndo());
    toolbar.querySelector('#btn-redo')?.addEventListener('click', () => this.config.onRedo());
    toolbar.querySelector('#btn-delete')?.addEventListener('click', () => this.config.onDelete());
    toolbar.querySelector('#btn-duplicate')?.addEventListener('click', () => this.config.onDuplicate());
    toolbar.querySelector('#btn-translate')?.addEventListener('click', () => this.setTransformMode('translate'));
    toolbar.querySelector('#btn-rotate')?.addEventListener('click', () => this.setTransformMode('rotate'));
    
    const snapCheckbox = toolbar.querySelector('#chk-snap') as HTMLInputElement;
    const snapSizeInput = toolbar.querySelector('#inp-snap-size') as HTMLInputElement;
    
    snapCheckbox?.addEventListener('change', (e) => {
      this.snapEnabled = (e.target as HTMLInputElement).checked;
      this.config.onToggleSnap(this.snapEnabled, this.snapGridSize);
    });
    
    snapSizeInput?.addEventListener('change', (e) => {
      this.snapGridSize = parseFloat((e.target as HTMLInputElement).value) || 1;
      if (this.snapEnabled) {
        this.config.onToggleSnap(true, this.snapGridSize);
      }
    });
  }

  /**
   * Create the asset palette panel
   */
  private createAssetPalette(): void {
    const palette = document.createElement('div');
    palette.id = 'asset-palette';
    palette.className = 'panel';
    palette.innerHTML = `
      <h3>Assets</h3>
      <div id="asset-list" class="asset-list"></div>
    `;

    document.body.appendChild(palette);
  }

  /**
   * Populate the asset palette with definitions
   */
  public populateAssetPalette(definitions: ObjectDefinition[]): void {
    const assetList = document.getElementById('asset-list');
    if (!assetList) return;

    assetList.innerHTML = '';

    definitions.forEach((def) => {
      const item = document.createElement('div');
      item.className = 'asset-item';
      item.dataset.definitionId = def.id;
      item.innerHTML = `
        <div class="asset-name">${def.displayName}</div>
        <div class="asset-id">${def.id}</div>
      `;
      item.addEventListener('click', () => this.selectAsset(def.id));
      assetList.appendChild(item);
    });
  }

  /**
   * Select an asset from the palette
   */
  private selectAsset(definitionId: string): void {
    // Clear previous selection
    document.querySelectorAll('.asset-item.selected').forEach((el) => {
      el.classList.remove('selected');
    });

    // Select new asset
    const selectedItem = document.querySelector(`[data-definition-id="${definitionId}"]`);
    if (selectedItem) {
      selectedItem.classList.add('selected');
    }

    this.selectedAssetId = definitionId;
    this.config.onAssetSelect(definitionId);
  }

  /**
   * Get the currently selected asset ID
   */
  public getSelectedAssetId(): string | null {
    return this.selectedAssetId;
  }

  /**
   * Create the inspector panel
   */
  private createInspector(): void {
    const inspector = document.createElement('div');
    inspector.id = 'inspector';
    inspector.className = 'panel';
    inspector.innerHTML = `
      <h3>Inspector</h3>
      <div id="inspector-content" class="inspector-content">
        <p class="no-selection">No object selected</p>
      </div>
    `;

    document.body.appendChild(inspector);
  }

  /**
   * Update the inspector with selected object data
   */
  public updateInspector(instanceId: string | null, definitionId: string | null, displayName: string | null,
                         position: { x: number; y: number; z: number } | null,
                         rotation: { x: number; y: number; z: number } | null): void {
    const content = document.getElementById('inspector-content');
    if (!content) return;

    if (!instanceId) {
      content.innerHTML = '<p class="no-selection">No object selected</p>';
      return;
    }

    content.innerHTML = `
      <div class="inspector-field">
        <label>Instance ID:</label>
        <span>${instanceId}</span>
      </div>
      <div class="inspector-field">
        <label>Definition:</label>
        <span>${definitionId}</span>
      </div>
      <div class="inspector-field">
        <label>Display Name:</label>
        <span>${displayName}</span>
      </div>
      <div class="inspector-section">
        <h4>Position</h4>
        <div class="vector-inputs">
          <label>X: <input type="number" id="pos-x" step="0.1" value="${position?.x.toFixed(2) || '0'}"></label>
          <label>Y: <input type="number" id="pos-y" step="0.1" value="${position?.y.toFixed(2) || '0'}"></label>
          <label>Z: <input type="number" id="pos-z" step="0.1" value="${position?.z.toFixed(2) || '0'}"></label>
        </div>
      </div>
      <div class="inspector-section">
        <h4>Rotation (degrees)</h4>
        <div class="vector-inputs">
          <label>X: <input type="number" id="rot-x" step="1" value="${rotation ? (rotation.x * 180 / Math.PI).toFixed(1) : '0'}"></label>
          <label>Y: <input type="number" id="rot-y" step="1" value="${rotation ? (rotation.y * 180 / Math.PI).toFixed(1) : '0'}"></label>
          <label>Z: <input type="number" id="rot-z" step="1" value="${rotation ? (rotation.z * 180 / Math.PI).toFixed(1) : '0'}"></label>
        </div>
      </div>
    `;

    // Add event listeners for manual editing (future enhancement)
    // For now, these are read-only displays updated by TransformControls
  }

  /**
   * Create the status area
   */
  private createStatusArea(): void {
    const status = document.createElement('div');
    status.id = 'status-bar';
    status.className = 'status-bar';
    status.textContent = 'Ready';

    document.body.appendChild(status);
  }

  /**
   * Show a status message
   */
  public showStatus(message: string): void {
    const statusBar = document.getElementById('status-bar');
    if (statusBar) {
      statusBar.textContent = message;
    }
  }

  /**
   * Update button states based on current editor state
   */
  public updateButtonStates(hasSelection: boolean): void {
    const undoBtn = document.getElementById('btn-undo') as HTMLButtonElement;
    const redoBtn = document.getElementById('btn-redo') as HTMLButtonElement;
    const deleteBtn = document.getElementById('btn-delete') as HTMLButtonElement;
    const duplicateBtn = document.getElementById('btn-duplicate') as HTMLButtonElement;

    if (undoBtn) undoBtn.disabled = !this.state.canUndo();
    if (redoBtn) redoBtn.disabled = !this.state.canRedo();
    if (deleteBtn) deleteBtn.disabled = !hasSelection;
    if (duplicateBtn) duplicateBtn.disabled = !hasSelection;
  }

  /**
   * Set the transform mode (translate/rotate)
   */
  private setTransformMode(mode: 'translate' | 'rotate'): void {
    this.currentTransformMode = mode;
    
    // Update button states
    const translateBtn = document.getElementById('btn-translate');
    const rotateBtn = document.getElementById('btn-rotate');
    
    if (translateBtn) translateBtn.classList.toggle('active', mode === 'translate');
    if (rotateBtn) rotateBtn.classList.toggle('active', mode === 'rotate');
    
    this.config.onSetTransformMode(mode);
    this.showStatus(`Transform mode: ${mode === 'translate' ? 'Move' : 'Rotate'}`);
  }

  /**
   * Get the current transform mode
   */
  public getTransformMode(): 'translate' | 'rotate' {
    return this.currentTransformMode;
  }

  /**
   * Setup keyboard shortcuts
   */
  private setupKeyboardShortcuts(): void {
    document.addEventListener('keydown', (e) => {
      // Don't trigger shortcuts when typing in inputs
      if (e.target instanceof HTMLInputElement || 
          e.target instanceof HTMLTextAreaElement ||
          (e.target as HTMLElement).isContentEditable) {
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const ctrlOrCmd = isMac ? e.metaKey : e.ctrlKey;

      // Transform mode shortcuts
      if (e.key.toLowerCase() === 'w') {
        e.preventDefault();
        this.setTransformMode('translate');
      } else if (e.key.toLowerCase() === 'e') {
        e.preventDefault();
        this.setTransformMode('rotate');
      }

      // Delete shortcut
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        this.config.onDelete();
      }

      // Duplicate shortcut
      if (ctrlOrCmd && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        this.config.onDuplicate();
      }

      // Undo shortcut
      if (ctrlOrCmd && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        this.config.onUndo();
      }

      // Redo shortcuts (Ctrl+Y or Ctrl+Shift+Z)
      if (ctrlOrCmd && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        e.preventDefault();
        this.config.onRedo();
      }
    });
  }

  /**
   * Update window title with dirty state
   */
  private updateWindowTitle(isDirty: boolean): void {
    const worldData = this.state.getWorldData();
    const dirtyIndicator = isDirty ? ' *' : '';
    document.title = `${worldData.name}${dirtyIndicator} - ScapeLike Editor`;
    
    // Also update toolbar display
    const nameDisplay = document.getElementById('world-name-display');
    if (nameDisplay) {
      nameDisplay.textContent = worldData.name + (isDirty ? ' *' : '');
    }
  }

  /**
   * Update object count display
   */
  public updateObjectCount(count: number): void {
    const countDisplay = document.getElementById('object-count');
    if (countDisplay) {
      countDisplay.textContent = `(${count} object${count !== 1 ? 's' : ''})`;
    }
  }

  /**
   * Update world name display
   */
  public updateWorldName(name: string): void {
    const nameDisplay = document.getElementById('world-name-display');
    if (nameDisplay) {
      nameDisplay.textContent = name;
    }
  }
}
