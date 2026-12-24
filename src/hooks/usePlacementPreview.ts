import { useCallback } from 'react';
import { BOARD_SIZE, canPlace, indexOf, isInsideBoard } from '../engine';
import type { Board, BoardCell, ShapeDefinition } from '../engine';

export const BOARD_PADDING = 12;
export const CELL_GAP = 2;
const EDGE_TOLERANCE = BOARD_PADDING;

export interface BoardLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BoardGeometry {
  pageX: number;
  pageY: number;
  width: number;
  height: number;
  cellSize: number;
  pitch: number;
  offset: number;
}

export interface Resolution {
  origin: BoardCell;
  valid: boolean;
  overBoard: boolean;
  cells: number[];
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function computeBoardGeometry(layout: BoardLayout): BoardGeometry {
  const innerWidth = Math.max(0, layout.width - BOARD_PADDING * 2);
  const cellSize = Math.max(0, Math.floor(innerWidth / BOARD_SIZE) - CELL_GAP);
  const pitch = cellSize + CELL_GAP;
  const gridSize = BOARD_SIZE * pitch;
  const centerOffset = Math.max(0, (innerWidth - gridSize) / 2);
  return {
    pageX: layout.x,
    pageY: layout.y,
    width: layout.width,
    height: layout.height,
    cellSize,
    pitch,
    offset: BOARD_PADDING + centerOffset,
  };
}

export function getCellCenter(
  geometry: BoardGeometry,
  row: number,
  column: number,
): { x: number; y: number } {
  return {
    x: geometry.pageX + geometry.offset + (column + 0.5) * geometry.pitch,
    y: geometry.pageY + geometry.offset + (row + 0.5) * geometry.pitch,
  };
}

export type ResolvePlacementSignature = (
  layout: BoardLayout,
  block: ShapeDefinition,
  fingerPosition: { x: number; y: number },
) => Resolution;

export function resolvePlacementOrigin(
  board: Board,
  layout: BoardLayout,
  block: ShapeDefinition,
  fingerPosition: { x: number; y: number },
): Resolution {
  const geometry = computeBoardGeometry(layout);
  if (geometry.pitch <= 0) {
    return { origin: { row: 0, column: 0 }, valid: false, overBoard: false, cells: [] };
  }

  const gridX = geometry.pageX + geometry.offset;
  const gridY = geometry.pageY + geometry.offset;
  const overBoard =
    fingerPosition.x >= geometry.pageX - EDGE_TOLERANCE &&
    fingerPosition.x <= geometry.pageX + geometry.width + EDGE_TOLERANCE &&
    fingerPosition.y >= geometry.pageY - EDGE_TOLERANCE &&
    fingerPosition.y <= geometry.pageY + geometry.height + EDGE_TOLERANCE;

  const rawRow = Math.round(
    (fingerPosition.y - gridY) / geometry.pitch - block.height / 2,
  );
  const rawColumn = Math.round(
    (fingerPosition.x - gridX) / geometry.pitch - block.width / 2,
  );
  const origin: BoardCell = {
    row: clamp(rawRow, 0, BOARD_SIZE - block.height),
    column: clamp(rawColumn, 0, BOARD_SIZE - block.width),
  };

  const cells = block.cells
    .map(cell => ({ row: origin.row + cell.row, column: origin.column + cell.column }))
    .filter(isInsideBoard);

  return {
    origin,
    valid: overBoard && cells.length === block.cells.length && canPlace(board, block, origin),
    overBoard,
    cells: cells.map(cell => indexOf(cell.row, cell.column)),
  };
}

export function usePlacementPreview(board: Board): ResolvePlacementSignature {
  return useCallback(
    (layout, block, fingerPosition) =>
      resolvePlacementOrigin(board, layout, block, fingerPosition),
    [board],
  );
}
