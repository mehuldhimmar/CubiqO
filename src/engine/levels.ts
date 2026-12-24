import { generateBlockSet, type GenerationOptions } from './generator';
import type { BlockGenerator } from './game';
import type { ShapeDefinition } from './types';

export const MAX_LEVEL = 1000;
export const STARTING_LEVEL = 1;
export const MAX_LINES_FOR_LEVEL = 60;
export const BASE_LINE_TARGET = 4;
export const BASE_MOVE_LIMIT = 20;
export const MIN_MOVE_LIMIT = 20;
export const MAX_MOVE_LIMIT = 200;
export const MOVES_PER_LINE = 2.5;

export const LEVEL_MOVE_LIMITS: Readonly<Record<number, number>> = {
  [STARTING_LEVEL]: BASE_MOVE_LIMIT,
};

export function clampLevel(level: number): number {
  if (!Number.isFinite(level)) {
    return STARTING_LEVEL;
  }
  return Math.min(
    Math.max(Math.round(level), STARTING_LEVEL),
    MAX_LEVEL,
  );
}

export function linesRequiredForLevel(level: number): number {
  const lvl = clampLevel(level);
  const t = lvl - STARTING_LEVEL;
  const raw = BASE_LINE_TARGET + 0.04 * t + 0.000012 * t * t;
  return Math.min(Math.round(raw), MAX_LINES_FOR_LEVEL);
}

export function movesAllowedForLevel(level: number): number {
  const lvl = clampLevel(level);
  const configured = LEVEL_MOVE_LIMITS[lvl];
  if (typeof configured === 'number' && Number.isFinite(configured) && configured > 0) {
    return Math.min(Math.round(configured), MAX_MOVE_LIMIT);
  }
  const fromLevel = BASE_MOVE_LIMIT + 0.08 * (lvl - STARTING_LEVEL);
  const fromLines = linesRequiredForLevel(lvl) * MOVES_PER_LINE + 8;
  return Math.min(
    Math.max(Math.round(Math.max(fromLevel, fromLines)), MIN_MOVE_LIMIT),
    MAX_MOVE_LIMIT,
  );
}

export function difficultyProgress(level: number): number {
  return (
    (clampLevel(level) - STARTING_LEVEL) /
    (MAX_LEVEL - STARTING_LEVEL)
  );
}

export function shapeDifficulty(shapeId: string): number {
  if (shapeId === 'single-1') {
    return 1;
  }
  if (shapeId === 'hline-2' || shapeId === 'vline-2') {
    return 2;
  }
  if (
    shapeId === 'hline-3' ||
    shapeId === 'vline-3' ||
    shapeId === 'square-2'
  ) {
    return 3;
  }
  if (shapeId === 'hline-4' || shapeId === 'vline-4' || shapeId.startsWith('l-')) {
    return 4;
  }
  // hline-5, vline-5, square-3, t-*, and any unknown id lean on the heaviest pool.
  return 5;
}

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * Math.min(Math.max(t, 0), 1);
}

function weightForDifficulty(
  difficulty: number,
  progress: number,
): number {
  const lowWeight = lerp(1, 0.05, progress);
  const highWeight = lerp(0.15, 1, progress);
  return lerp(lowWeight, highWeight, (difficulty - 1) / 4);
}

export function levelWeights(
  level: number,
): (shape: ShapeDefinition) => number {
  const progress = difficultyProgress(level);
  return shape => weightForDifficulty(shapeDifficulty(shape.id), progress);
}

export function createLevelGenerator(
  level: number,
  options: GenerationOptions = {},
): BlockGenerator {
  const weights = levelWeights(level);
  return () =>
    generateBlockSet({
      ...options,
      weights,
    });
}