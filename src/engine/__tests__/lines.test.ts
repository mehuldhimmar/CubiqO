import { createEmptyBoard, getCell, setCell } from '../board';
import { BOARD_SIZE } from '../constants';
import { clearLines, getFullColumns, getFullRows } from '../lines';
import type { Board } from '../types';

function fullRowBoard(row: number): Board {
  let board = createEmptyBoard();
  for (let column = 0; column < BOARD_SIZE; column += 1) {
    board = setCell(board, row, column);
  }
  return board;
}

function fillRow(board: Board, row: number): Board {
  let next = board;
  for (let column = 0; column < BOARD_SIZE; column += 1) {
    next = setCell(next, row, column);
  }
  return next;
}

function fillColumn(board: Board, column: number): Board {
  let next = board;
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    next = setCell(next, row, column);
  }
  return next;
}

describe('line clearing', () => {
  it('detects a full row only', () => {
    const board = fullRowBoard(3);
    expect(getFullRows(board)).toEqual([3]);
    expect(getFullColumns(board)).toEqual([]);
  });

  it('detects a full column only', () => {
    const board = fillColumn(createEmptyBoard(), 5);
    expect(getFullColumns(board)).toEqual([5]);
    expect(getFullRows(board)).toEqual([]);
  });

  it('clears a complete row', () => {
    const result = clearLines(fullRowBoard(2));
    expect(result.linesCleared).toBe(1);
    expect(result.rowsCleared).toEqual([2]);
    expect(result.columnsCleared).toEqual([]);
    for (let column = 0; column < BOARD_SIZE; column += 1) {
      expect(getCell(result.board, 2, column)).toBe(0);
    }
  });

  it('clears a complete column', () => {
    const result = clearLines(fillColumn(createEmptyBoard(), 4));
    expect(result.linesCleared).toBe(1);
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      expect(getCell(result.board, row, 4)).toBe(0);
    }
  });

  it('detects and clears multiple rows together', () => {
    const fullBoard: Board = Array(64).fill(1) as Board;
    const result = clearLines(fullBoard);
    expect(result.linesCleared).toBe(16);
    expect(result.rowsCleared).toHaveLength(8);
    expect(result.columnsCleared).toHaveLength(8);
    expect(result.board.every(cell => cell === 0)).toBe(true);
  });

  it('clears a row and a column in the same move', () => {
    const board = fillColumn(fillRow(createEmptyBoard(), 0), 0);
    const result = clearLines(board);
    expect(result.linesCleared).toBe(2);
    expect(result.rowsCleared).toEqual([0]);
    expect(result.columnsCleared).toEqual([0]);
    expect(result.board.every(cell => cell === 0)).toBe(true);
  });

  it('returns the number of lines for scoring', () => {
    const board = fillColumn(fillRow(fillRow(createEmptyBoard(), 0), 1), 7);
    const result = clearLines(board);
    expect(result.linesCleared).toBe(3);
  });
});