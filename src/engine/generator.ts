import { BLOCKS_PER_SET } from './constants';
import { getShapeLibrary } from './shapes';
import type { ShapeDefinition } from './types';

export interface GenerationOptions {
  rng?: () => number;
  library?: ShapeDefinition[];
}

export function pickRandomShape(rng: () => number): ShapeDefinition {
  const library = getShapeLibrary();
  const index = Math.floor(rng() * library.length);
  return library[Math.min(index, library.length - 1)];
}

export function generateBlockSet(
  options: GenerationOptions = {},
): ShapeDefinition[] {
  const rng = options.rng ?? Math.random;
  const pool = options.library ?? getShapeLibrary();

  const blocks: ShapeDefinition[] = [];
  for (let i = 0; i < BLOCKS_PER_SET; i += 1) {
    const index = Math.floor(rng() * pool.length);
    blocks.push(pool[Math.min(index, pool.length - 1)]);
  }
  return blocks;
}

export function generateBlockSetFromUsed(
  usedShapeIds: string[],
  options: GenerationOptions = {},
): ShapeDefinition[] {
  const rng = options.rng ?? Math.random;
  const pool =
    options.library ??
    getShapeLibrary().filter(shape => !usedShapeIds.includes(shape.id));

  if (pool.length === 0) {
    return generateBlockSet(options);
  }

  const blocks: ShapeDefinition[] = [];
  for (let i = 0; i < BLOCKS_PER_SET; i += 1) {
    const index = Math.floor(rng() * pool.length);
    blocks.push(pool[Math.min(index, pool.length - 1)]);
  }
  return blocks;
}