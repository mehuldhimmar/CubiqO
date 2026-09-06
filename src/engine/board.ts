import { BOARD_CELL_COUNT, BOARD_SIZE } from './constants';
import type { Board, BoardCell } from './types';

export function createEmptyBoard(): Board {
  return Array<0 | 1>(BOARD_CELL_COUNT).fill(0);
}

export function indexOf(row: number, column: number): number {
  return row * BOARD_SIZE + column;
}

export function isInsideBoard(cell: BoardCell): boolean {
  return (
    cell.row >= 0 &&
    cell.row < BOARD_SIZE &&
    cell.column >= 0 &&
    cell.column < BOARD_SIZE
  );
}

export function setCell(board: Board, row: number, column: number): Board {
  const next = board.slice();
  next[indexOf(row, column)] = 1;
  return next;
}

export function removeCell(board: Board, row: number, column: number): Board {
  const next = board.slice();
  next[indexOf(row, column)] = 0;
  return next;
}

export function getCell(board: Board, row: number, column: number): 0 | 1 {
  return board[indexOf(row, column)] ?? 0;
}

export function getRow(board: Board, row: number): number[] {
  const values: number[] = [];
  for (let column = 0; column < BOARD_SIZE; column += 1) {
    values.push(board[indexOf(row, column)]);
  }
  return values;
}

export function getColumn(board: Board, column: number): number[] {
  const values: number[] = [];
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    values.push(board[indexOf(row, column)]);
  }
  return values;
}

export function isRowFull(board: Board, row: number): boolean {
  return getRow(board, row).every(value => value === 1);
}

export function isColumnFull(board: Board, column: number): boolean {
  return getColumn(board, column).every(value => value === 1);
}