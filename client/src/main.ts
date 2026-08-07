import { Game } from './Game';
import { DefinitionRegistry, registerDefaultObjectDefinitions, registerDefaultNPCDefinitions } from 'shared';
import { ModelLoader } from './loaders/ModelLoader';
import { WorldLoader } from './loaders/WorldLoader';

/**
 * Application entry point
 */
async function main(): Promise<void> {
  console.log('Starting RuneScape RPG...');

  // Create and start the game
  const game = new Game('app');
  game.start();

  console.log('Game initialized successfully!');
  console.log('Controls:');
  console.log('  - Left mouse button + drag: Rotate camera');
  console.log('  - Right mouse button + drag: Pan camera');
  console.log('  - Scroll wheel: Zoom in/out');

  // Setup definition registry
  const definitionRegistry = new DefinitionRegistry();
  registerDefaultObjectDefinitions(definitionRegistry.objects);
  registerDefaultNPCDefinitions(definitionRegistry.npcs);

  console.log(`Registered ${definitionRegistry.objects.size()} object definitions`);
  console.log(`Registered ${definitionRegistry.npcs.size()} NPC definitions`);

  // Setup model loader
  const modelLoader = new ModelLoader('/assets/');

  // Setup world loader
  const worldLoader = new WorldLoader(modelLoader, definitionRegistry, true);

  // Load the test world
  try {
    const stats = await worldLoader.loadFromUrl('/worlds/test-world.json', game.getWorldRoot());
    console.log('World loaded successfully!');
    console.log(`  Total objects: ${stats.totalObjects}`);
    console.log(`  Unique models: ${stats.uniqueModelsLoaded}`);
    if (stats.errors.length > 0) {
      console.warn(`  Errors: ${stats.errors.length}`);
      stats.errors.forEach((err) => console.warn(`    - ${err}`));
    }
  } catch (error) {
    console.error('Failed to load world:', error instanceof Error ? error.message : String(error));
  }
}

// Start the application
main().catch(console.error);
