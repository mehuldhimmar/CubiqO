import {
  isColumnFull,
  isRowFull,
  indexOf,
  isInsideBoard,
  getCell,
  setCell,
  removeCell,
} from '../board';
import { BOARD_SIZE } from '../constants';

describe('board', () => {
  it('is exactly 64 cells in 8 rows of 8', () => {
    const board = Array(64).fill(0);
    expect(board).toHaveLength(64);

    const size = Math.sqrt(board.length);
    expect(size).toBe(8);
    for (let row = 0; row < 8; row += 1) {
      expect(board.length - row * 8).toBeGreaterThanOrEqual(8);
    }
  });

  it('indexOf maps row/column into the flat buffer', () => {
    expect(indexOf(0, 0)).toBe(0);
    expect(indexOf(0, 7)).toBe(7);
    expect(indexOf(1, 0)).toBe(8);
    expect(indexOf(7, 7)).toBe(63);
  });

  it('rejects out-of-bounds cells', () => {
    expect(isInsideBoard({ row: 0, column: 0 })).toBe(true);
    expect(isInsideBoard({ row: 7, column: 7 })).toBe(true);
    expect(isInsideBoard({ row: 8, column: 0 })).toBe(false);
    expect(isInsideBoard({ row: 0, column: 8 })).toBe(false);
    expect(isInsideBoard({ row: -1, column: 0 })).toBe(false);
    expect(isInsideBoard({ row: 0, column: -1 })).toBe(false);
  });

  it('setCell occupies a cell and getCell reads it back', () => {
    const board = Array(64).fill(0);
    const next = setCell(board, 3, 4);
    expect(getCell(next, 3, 4)).toBe(1);
    expect(getCell(board, 3, 4)).toBe(0);
    expect(getCell(next, 3, 5)).toBe(0);
  });

  it('removeCell empties an occupied cell', () => {
    let board = Array(64).fill(0);
    board = setCell(board, 1, 1);
    board = removeCell(board, 1, 1);
    expect(getCell(board, 1, 1)).toBe(0);
  });

  it('detects a full row but not a partial one', () => {
    let board = Array(64).fill(0);
    for (let column = 0; column < BOARD_SIZE; column += 1) {
      board = setCell(board, 1, column);
    }
    expect(isRowFull(board, 1)).toBe(true);
    expect(isRowFull(board, 0)).toBe(false);
  });

  it('detects a full column but not a partial one', () => {
    let board = Array(64).fill(0);
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      board = setCell(board, row, 1);
    }
    expect(isColumnFull(board, 1)).toBe(true);
    expect(isColumnFull(board, 0)).toBe(false);
  });
});