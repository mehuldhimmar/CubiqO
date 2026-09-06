import { createEmptyBoard, setCell } from '../board';
import { canPlace, placeBlock } from '../placement';
import type { Board } from '../types';

const single = {
  id: 'single',
  cells: [{ row: 0, column: 0 }],
  width: 1,
  height: 1,
};

const lBlock = {
  id: 'l',
  cells: [
    { row: 0, column: 0 },
    { row: 1, column: 0 },
    { row: 2, column: 0 },
    { row: 2, column: 1 },
  ],
  width: 2,
  height: 3,
};

const wide = {
  id: 'hline-4',
  cells: [
    { row: 0, column: 0 },
    { row: 0, column: 1 },
    { row: 0, column: 2 },
    { row: 0, column: 3 },
  ],
  width: 4,
  height: 1,
};

describe('placement validation', () => {
  it('accepts a block fully inside empty cells', () => {
    const board = createEmptyBoard();
    expect(canPlace(board, single, { row: 0, column: 0 })).toBe(true);
    expect(canPlace(board, lBlock, { row: 3, column: 3 })).toBe(true);
  });

  it('rejects a block partially outside the board', () => {
    const board = createEmptyBoard();
    expect(canPlace(board, wide, { row: 0, column: 5 })).toBe(false);
    expect(canPlace(board, lBlock, { row: 6, column: 0 })).toBe(false);
  });

  it('rejects a block wholly outside the board', () => {
    const board = createEmptyBoard();
    expect(canPlace(board, single, { row: 8, column: 8 })).toBe(false);
    expect(canPlace(board, single, { row: -1, column: 0 })).toBe(false);
  });

  it('rejects overlapping an occupied cell', () => {
    let board: Board = createEmptyBoard();
    board = setCell(board, 0, 0);
    expect(canPlace(board, single, { row: 0, column: 0 })).toBe(false);
    expect(canPlace(board, single, { row: 0, column: 1 })).toBe(true);
  });

  it('invalid placement does not modify the board', () => {
    const board = createEmptyBoard();
    const before = board.slice();
    expect(canPlace(board, wide, { row: 0, column: 5 })).toBe(false);
    const placed = placeBlock(board, wide, { row: 0, column: 5 });
    expect(placed).toEqual(before);
  });

  it('placeBlock occupies target cells after a valid placement', () => {
    const board = createEmptyBoard();
    const next = placeBlock(board, lBlock, { row: 0, column: 0 });
    const occupied = next.filter(cell => cell === 1);
    expect(occupied).toHaveLength(4);
  });
});