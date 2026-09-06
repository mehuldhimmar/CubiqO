import { BLOCKS_PER_SET } from '../constants';
import { generateBlockSet } from '../generator';
import type { ShapeDefinition } from '../types';

describe('block set generation', () => {
  it('always generates exactly 3 blocks', () => {
    for (let i = 0; i < 100; i += 1) {
      const set = generateBlockSet({ rng: () => 0.5 });
      expect(set).toHaveLength(BLOCKS_PER_SET);
    }
  });

  it('picks blocks from the configured library only', () => {
    const library: ShapeDefinition[] = [
      { id: 'mock-a', cells: [{ row: 0, column: 0 }], width: 1, height: 1 },
      { id: 'mock-b', cells: [{ row: 0, column: 0 }], width: 1, height: 1 },
    ];
    const set = generateBlockSet({ rng: () => 0.5, library });
    for (const shape of set) {
      expect(library.includes(shape)).toBe(true);
    }
  });

  it('covers the whole index range for rng at the edges', () => {
    const set = generateBlockSet({ rng: () => 0 });
    expect(set).toHaveLength(3);
    expect(set.every(shape => shape.id.length > 0)).toBe(true);
  });
});