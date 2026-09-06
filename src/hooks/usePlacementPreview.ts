import { useCallback } from 'react';
import { BOARD_SIZE, canPlace } from '../engine';
import type { Board, BoardCell, ShapeDefinition } from '../engine';

export interface BoardLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Resolution {
  origin: BoardCell;
  valid: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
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
  const cellSize = layout.width / BOARD_SIZE;
  const relativeX = fingerPosition.x - layout.x;
  const relativeY = fingerPosition.y - layout.y;

  let anchorRow = Math.round(relativeY / cellSize - (block.height - 1) / 2);
  let anchorColumn = Math.round(relativeX / cellSize - (block.width - 1) / 2);

  anchorRow = clamp(anchorRow, 0, BOARD_SIZE - 1);
  anchorColumn = clamp(anchorColumn, 0, BOARD_SIZE - 1);

  const origin: BoardCell = { row: anchorRow, column: anchorColumn };
  return {
    origin,
    valid: canPlace(board, block, origin),
  };
}

export function usePlacementPreview(board: Board): ResolvePlacementSignature {
  return useCallback(
    (layout: BoardLayout, block: ShapeDefinition, fingerPosition: { x: number; y: number }) =>
      resolvePlacementOrigin(board, layout, block, fingerPosition),
    [board],
  );
}