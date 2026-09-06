import { isColumnFull, isRowFull, removeCell } from './board';
import { BOARD_SIZE } from './constants';
import type { Board, LineClearResult } from './types';

export function getFullRows(board: Board): number[] {
  const rows: number[] = [];
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    if (isRowFull(board, row)) {
      rows.push(row);
    }
  }
  return rows;
}

export function getFullColumns(board: Board): number[] {
  const columns: number[] = [];
  for (let column = 0; column < BOARD_SIZE; column += 1) {
    if (isColumnFull(board, column)) {
      columns.push(column);
    }
  }
  return columns;
}

export function clearLines(board: Board): LineClearResult {
  const rowsCleared = getFullRows(board);
  const columnsCleared = getFullColumns(board);

  let next = board;
  for (const row of rowsCleared) {
    for (let column = 0; column < BOARD_SIZE; column += 1) {
      next = removeCell(next, row, column);
    }
  }
  for (const column of columnsCleared) {
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      next = removeCell(next, row, column);
    }
  }

  return {
    board: next,
    linesCleared: rowsCleared.length + columnsCleared.length,
    rowsCleared,
    columnsCleared,
  };
}