import { generateBlockSet } from '../generator';
import {
  LEVEL_MOVE_LIMITS,
  MAX_LEVEL,
  MAX_LINES_FOR_LEVEL,
  MAX_MOVE_LIMIT,
  MIN_MOVE_LIMIT,
  STARTING_LEVEL,
  clampLevel,
  createLevelGenerator,
  difficultyProgress,
  levelWeights,
  linesRequiredForLevel,
  movesAllowedForLevel,
  shapeDifficulty,
} from '../levels';
import { getShapeById } from '../shapes';
import { BLOCKS_PER_SET } from '../constants';

describe('level helpers', () => {
  it('clamps levels to the [1, 1000] range', () => {
    expect(clampLevel(0)).toBe(STARTING_LEVEL);
    expect(clampLevel(-5)).toBe(STARTING_LEVEL);
    expect(clampLevel(1)).toBe(1);
    expect(clampLevel(500)).toBe(500);
    expect(clampLevel(1001)).toBe(MAX_LEVEL);
    expect(clampLevel(Number.NaN)).toBe(STARTING_LEVEL);
    expect(clampLevel(Number.POSITIVE_INFINITY)).toBe(STARTING_LEVEL);
  });

  it('ramps the line target across levels without exceeding the cap', () => {
    const first = linesRequiredForLevel(STARTING_LEVEL);
    expect(first).toBeGreaterThanOrEqual(2);

    let previous = first;
    const samples = [10, 50, 100, 300, 500, 800, MAX_LEVEL];
    for (const level of samples) {
      const target = linesRequiredForLevel(level);
      expect(target).toBeGreaterThanOrEqual(previous);
      expect(target).toBeLessThanOrEqual(MAX_LINES_FOR_LEVEL);
      previous = target;
    }
    expect(linesRequiredForLevel(MAX_LEVEL)).toBeGreaterThan(first);
  });

  it('difficulty progress spans 0..1 over the full level range', () => {
    expect(difficultyProgress(STARTING_LEVEL)).toBe(0);
    expect(difficultyProgress(MAX_LEVEL)).toBe(1);
    expect(difficultyProgress(500)).toBeGreaterThan(0);
    expect(difficultyProgress(500)).toBeLessThan(1);
  });

  it('provides a configurable move limit for each level', () => {
    expect(movesAllowedForLevel(STARTING_LEVEL)).toBe(20);
    expect(movesAllowedForLevel(0)).toBe(movesAllowedForLevel(STARTING_LEVEL));
    expect(movesAllowedForLevel(2000)).toBe(movesAllowedForLevel(MAX_LEVEL));

    let previous = 0;
    for (const level of [1, 2, 10, 50, 100, 300, 500, 800, MAX_LEVEL]) {
      const limit = movesAllowedForLevel(level);
      expect(limit).toBeGreaterThanOrEqual(previous);
      expect(limit).toBeGreaterThanOrEqual(MIN_MOVE_LIMIT);
      expect(limit).toBeLessThanOrEqual(MAX_MOVE_LIMIT);
      previous = limit;
    }

    const mutable = LEVEL_MOVE_LIMITS as Record<number, number>;
    const original = mutable[7];
    try {
      mutable[7] = 33;
      expect(movesAllowedForLevel(7)).toBe(33);
      expect(movesAllowedForLevel(8)).not.toBe(33);
    } finally {
      if (original === undefined) {
        delete mutable[7];
      } else {
        mutable[7] = original;
      }
    }
  });

  it('labels shapes with a difficulty from 1 to 5', () => {
    expect(shapeDifficulty('single-1')).toBe(1);
    expect(shapeDifficulty('hline-2')).toBe(2);
    expect(shapeDifficulty('vline-2')).toBe(2);
    expect(shapeDifficulty('hline-3')).toBe(3);
    expect(shapeDifficulty('square-2')).toBe(3);
    expect(shapeDifficulty('hline-4')).toBe(4);
    expect(shapeDifficulty('l-0')).toBe(4);
    expect(shapeDifficulty('l-3')).toBe(4);
    expect(shapeDifficulty('hline-5')).toBe(5);
    expect(shapeDifficulty('square-3')).toBe(5);
    expect(shapeDifficulty('t-2')).toBe(5);
    expect(shapeDifficulty('unknown-id')).toBe(5);
  });
});

describe('level-based generation', () => {
  it('early levels favour small shapes over large ones', () => {
    const weights = levelWeights(STARTING_LEVEL);
    const single = getShapeById('single-1');
    const squareThree = getShapeById('square-3');

    expect(single).toBeDefined();
    expect(squareThree).toBeDefined();
    expect(weights(single!)).toBeGreaterThan(weights(squareThree!));
  });

  it('late levels favour large shapes over small ones', () => {
    const weights = levelWeights(MAX_LEVEL);
    const single = getShapeById('single-1');
    const squareThree = getShapeById('square-3');

    expect(weights(squareThree!)).toBeGreaterThan(weights(single!));
  });

  it('the same shape becomes harder to get at higher levels', () => {
    const single = getShapeById('single-1');
    const squareThree = getShapeById('square-3');
    expect(levelWeights(STARTING_LEVEL)(single!)).toBeGreaterThan(
      levelWeights(MAX_LEVEL)(single!),
    );
    expect(levelWeights(STARTING_LEVEL)(squareThree!)).toBeLessThan(
      levelWeights(MAX_LEVEL)(squareThree!),
    );
  });

  it('level generators always produce a full tray of valid shapes', () => {
    const early = createLevelGenerator(STARTING_LEVEL, { rng: () => 0.5 })();
    const late = createLevelGenerator(MAX_LEVEL, { rng: () => 0.5 })();
    for (const set of [early, late]) {
      expect(set).toHaveLength(BLOCKS_PER_SET);
      expect(set.every(shape => shape.id.length > 0)).toBe(true);
    }
  });

  it('weighted generation respects injected weights', () => {
    const set = generateBlockSet({
      rng: () => 0.99,
      library: [getShapeById('single-1')!, getShapeById('square-3')!],
      weights: shape => (shape.id === 'single-1' ? 1000 : 1),
    });
    expect(set.every(shape => shape.id === 'single-1')).toBe(true);
  });
});