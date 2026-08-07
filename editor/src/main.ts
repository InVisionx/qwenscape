import { Editor } from './Editor';

/**
 * Application entry point for the World Editor
 */
function main(): void {
  console.log('Starting World Editor...');

  // Create and start the editor
  const editor = new Editor('app');
  editor.start();

  console.log('Editor initialized successfully!');
  console.log('Controls:');
  console.log('  - Left mouse button + drag: Rotate camera');
  console.log('  - Right mouse button + drag: Pan camera');
  console.log('  - Scroll wheel: Zoom in/out');
}

// Start the application
main();
