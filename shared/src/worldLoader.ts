/**
 * World Data Loader
 * 
 * Provides runtime validation for world JSON files using Zod schemas.
 * This ensures that loaded world data conforms to the expected format.
 */

import { WorldData, WorldDataSchema } from './schemas';
import { z } from 'zod';

/**
 * Loads and validates world data from a JSON string or parsed object.
 * 
 * @param jsonContent - The raw JSON content as a string or already parsed object
 * @returns Validated WorldData object
 * @throws Error if validation fails with detailed error messages
 */
export function loadWorldData(jsonContent: string | object): WorldData {
  try {
    // Parse the JSON if it's a string
    const data = typeof jsonContent === 'string' ? JSON.parse(jsonContent) : jsonContent;
    
    // Validate against the Zod schema
    const validatedData = WorldDataSchema.parse(data);
    
    return validatedData;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
      throw new Error(`World data validation failed: ${errorMessages}`);
    } else {
      throw new Error(`Failed to load world data: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
