import { BOARD_SIZE, createEmptyBoard, getShapeLibrary, setCell, targetCells } from '../../engine';
import {
  computeBoardGeometry,
  getCellCenter,
  resolvePlacementOrigin,
  type BoardLayout,
} from '../usePlacementPreview';
import type { Board, ShapeDefinition } from '../../engine';

const SHAPES = getShapeLibrary();

function makeLayout(size: number): BoardLayout {
  return { x: 40, y: 120, width: size, height: size };
}

function fingerForCell(layout: BoardLayout, row: number, column: number) {
  return getCellCenter(computeBoardGeometry(layout), row, column);
}

describe('board geometry', () => {
  it.each([288, 320, 360, 396, 420, 419.5])('matches the rendered grid for width %s', width => {
    const layout = makeLayout(width);
    const geometry = computeBoardGeometry(layout);
    const innerWidth = width - 24;
    const cellSize = Math.max(0, Math.floor(innerWidth / BOARD_SIZE) - 2);
    const pitch = cellSize + 2;
    const gridSize = BOARD_SIZE * pitch;
    const offset = 12 + Math.max(0, (innerWidth - gridSize) / 2);

    expect(geometry.cellSize).toBe(cellSize);
    expect(geometry.pitch).toBe(pitch);
    expect(geometry.offset).toBe(offset);
    expect(geometry.offset + BOARD_SIZE * pitch).toBeLessThanOrEqual(width + 0.001);
  });
});

describe('resolvePlacementOrigin', () => {
  const board = createEmptyBoard();

  it.each([288, 360, 420])('snaps every shape to the exact cell under the finger at board width %s', width => {
    const layout = makeLayout(width);
    const geometry = computeBoardGeometry(layout);
    for (const shape of SHAPES) {
      for (let row = 0; row <= BOARD_SIZE - shape.height; row += 1) {
        for (let column = 0; column <= BOARD_SIZE - shape.width; column += 1) {
          const finger = fingerForCell(layout, row, column);
          const resolution = resolvePlacementOrigin(board, layout, shape, finger);
          const expectedRow =
            Math.max(0, Math.min(BOARD_SIZE - shape.height, Math.round(row + 0.5 - shape.height / 2))) || 0;
          const expectedColumn =
            Math.max(0, Math.min(BOARD_SIZE - shape.width, Math.round(column + 0.5 - shape.width / 2))) || 0;
          expect(resolution.origin).toEqual({ row: expectedRow, column: expectedColumn });
          expect(resolution.valid).toBe(true);
          expect(resolution.overBoard).toBe(true);
          expect(resolution.cells).toEqual(
            targetCells(shape, resolution.origin).map(cell => cell.row * BOARD_SIZE + cell.column),
          );

          const pieceLeft = finger.x - (shape.width * geometry.pitch) / 2;
          const pieceTop = finger.y - (shape.height * geometry.pitch) / 2;
          const snappedLeft =
            geometry.pageX + geometry.offset + resolution.origin.column * geometry.pitch;
          const snappedTop =
            geometry.pageY + geometry.offset + resolution.origin.row * geometry.pitch;
          const rawColumn = Math.round(column + 0.5 - shape.width / 2);
          const rawRow = Math.round(row + 0.5 - shape.height / 2);
          if (rawColumn >= 0 && rawColumn <= BOARD_SIZE - shape.width) {
            expect(Math.abs(pieceLeft - snappedLeft)).toBeLessThanOrEqual(
              geometry.pitch / 2 + 1e-6,
            );
          }
          if (rawRow >= 0 && rawRow <= BOARD_SIZE - shape.height) {
            expect(Math.abs(pieceTop - snappedTop)).toBeLessThanOrEqual(
              geometry.pitch / 2 + 1e-6,
            );
          }
        }
      }
    }
  });

  it('clamps shapes near edges and corners without wrapping cell indices', () => {
    const layout = makeLayout(420);
    const shape = SHAPES.find(item => item.id === 'square-3') as ShapeDefinition;
    const topLeft = fingerForCell(layout, 0, 0);
    const bottomRight = fingerForCell(layout, BOARD_SIZE - 1, BOARD_SIZE - 1);

    const atTopLeft = resolvePlacementOrigin(board, layout, shape, topLeft);
    expect(atTopLeft.origin).toEqual({ row: 0, column: 0 });
    expect(atTopLeft.valid).toBe(true);
    expect(atTopLeft.cells.every(index => index >= 0 && index < BOARD_SIZE * BOARD_SIZE)).toBe(true);

    const atBottomRight = resolvePlacementOrigin(board, layout, shape, bottomRight);
    expect(atBottomRight.origin).toEqual({ row: BOARD_SIZE - 3, column: BOARD_SIZE - 3 });
    expect(atBottomRight.valid).toBe(true);
    expect(atBottomRight.cells.every(index => index >= 0 && index < BOARD_SIZE * BOARD_SIZE)).toBe(true);
  });

  it('rejects placements that overlap occupied cells', () => {
    const layout = makeLayout(360);
    let occupied: Board = createEmptyBoard();
    occupied = setCell(occupied, 3, 3);
    const shape = SHAPES.find(item => item.id === 'square-2') as ShapeDefinition;

    const resolution = resolvePlacementOrigin(occupied, layout, shape, fingerForCell(layout, 3, 3));
    expect(resolution.valid).toBe(false);
    expect(resolution.overBoard).toBe(true);
    expect(resolution.cells).toContain(3 * BOARD_SIZE + 3);
  });

  it('does not show a placement when the finger is outside the board', () => {
    const layout = makeLayout(360);
    const shape = SHAPES.find(item => item.id === 'single-1') as ShapeDefinition;
    const trayFinger = { x: layout.x + 100, y: layout.y + layout.height + 80 };

    const resolution = resolvePlacementOrigin(board, layout, shape, trayFinger);
    expect(resolution.overBoard).toBe(false);
    expect(resolution.valid).toBe(false);
  });

  it('handles a zero-sized layout safely', () => {
    const layout = makeLayout(0);
    const shape = SHAPES.find(item => item.id === 'single-1') as ShapeDefinition;
    const resolution = resolvePlacementOrigin(board, layout, shape, { x: 0, y: 0 });
    expect(resolution.valid).toBe(false);
    expect(resolution.overBoard).toBe(false);
  });
});
