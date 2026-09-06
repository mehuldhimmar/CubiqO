import { BLOCKS_PER_SET } from './constants';
import { getShapeLibrary } from './shapes';
import type { ShapeDefinition } from './types';

export interface GenerationOptions {
  rng?: () => number;
  library?: ShapeDefinition[];
  weights?: (shape: ShapeDefinition) => number;
}

export function pickRandomShape(rng: () => number): ShapeDefinition {
  const library = getShapeLibrary();
  const index = Math.floor(rng() * library.length);
  return library[Math.min(index, library.length - 1)];
}

export function pickWeightedShape(
  pool: ShapeDefinition[],
  weights: (shape: ShapeDefinition) => number,
  rng: () => number,
): ShapeDefinition {
  const totals: number[] = [];
  let sum = 0;
  for (const shape of pool) {
    const weight = Math.max(weights(shape), 0);
    sum += weight;
    totals.push(sum);
  }
  if (sum <= 0) {
    const fallback = Math.floor(rng() * pool.length);
    return pool[Math.min(fallback, pool.length - 1)];
  }
  const roll = rng() * sum;
  for (let i = 0; i < pool.length; i += 1) {
    if (roll < totals[i]) {
      return pool[i];
    }
  }
  return pool[pool.length - 1];
}

export function generateBlockSet(
  options: GenerationOptions = {},
): ShapeDefinition[] {
  const rng = options.rng ?? Math.random;
  const pool = options.library ?? getShapeLibrary();
  const weights = options.weights;

  const blocks: ShapeDefinition[] = [];
  for (let i = 0; i < BLOCKS_PER_SET; i += 1) {
    if (weights) {
      blocks.push(pickWeightedShape(pool, weights, rng));
    } else {
      const index = Math.floor(rng() * pool.length);
      blocks.push(pool[Math.min(index, pool.length - 1)]);
    }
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