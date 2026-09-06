import { getCell, isInsideBoard, setCell } from './board';
import type { Board, BoardCell, ShapeDefinition } from './types';

export function targetCells(
  block: ShapeDefinition,
  origin: BoardCell,
): BoardCell[] {
  return block.cells.map(cell => ({
    row: origin.row + cell.row,
    column: origin.column + cell.column,
  }));
}

export function isPlacementInsideBoard(
  block: ShapeDefinition,
  origin: BoardCell,
): boolean {
  return targetCells(block, origin).every(cell => isInsideBoard(cell));
}

export function canPlace(
  board: Board,
  block: ShapeDefinition,
  origin: BoardCell,
): boolean {
  if (!isPlacementInsideBoard(block, origin)) {
    return false;
  }
  return targetCells(block, origin).every(
    cell => getCell(board, cell.row, cell.column) === 0,
  );
}

export function placeBlock(
  board: Board,
  block: ShapeDefinition,
  origin: BoardCell,
): Board {
  if (!canPlace(board, block, origin)) {
    return board;
  }
  let next = board;
  for (const cell of targetCells(block, origin)) {
    next = setCell(next, cell.row, cell.column);
  }
  return next;
}