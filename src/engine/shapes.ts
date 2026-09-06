import type { BoardCell, ShapeDefinition } from './types';

/**
 * Shape builders. Each builder returns a ShapeDefinition. Cell coordinates are
 * relative to the shape's top-left bounding box.
 */

function makeShape(id: string, cells: BoardCell[]): ShapeDefinition {
  const rows = cells.map(cell => cell.row);
  const columns = cells.map(cell => cell.column);
  return {
    id,
    cells,
    width: Math.max(...columns) + 1,
    height: Math.max(...rows) + 1,
  };
}

type Cell = [row: number, column: number];

function cellsFromTuples(tuples: Cell[]): BoardCell[] {
  return tuples.map(([row, column]) => ({ row, column }));
}

export function rotateCells(
  cells: BoardCell[],
  width: number,
  height: number,
): { cells: BoardCell[]; width: number; height: number } {
  const rotated: BoardCell[] = cells.map(cell => ({
    row: cell.column,
    column: height - 1 - cell.row,
  }));
  const rows = rotated.map(cell => cell.row);
  const columns = rotated.map(cell => cell.column);
  return {
    cells: rotated,
    width: Math.max(...columns) + 1,
    height: Math.max(...rows) + 1,
  };
}

function buildFullLine(name: string, size: number): ShapeDefinition {
  return makeShape(
    `${name}-${size}`,
    cellsFromTuples(Array.from({ length: size }, (_, column) => [0, column])),
  );
}

function buildVerticalLine(size: number): ShapeDefinition {
  return makeShape(
    `vline-${size}`,
    cellsFromTuples(Array.from({ length: size }, (_, row) => [row, 0])),
  );
}

function buildSquare(size: number): ShapeDefinition {
  const cells: BoardCell[] = [];
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      cells.push({ row, column });
    }
  }
  return makeShape(`square-${size}`, cells);
}

function buildLShapes(): ShapeDefinition[] {
  const base: Cell[] = [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
  ];
  const definitions: ShapeDefinition[] = [];
  let current = cellsFromTuples(base);
  let width = 2;
  let height = 3;
  for (let rotation = 0; rotation < 4; rotation += 1) {
    definitions.push(makeShape(`l-${rotation}`, current));
    const next = rotateCells(current, width, height);
    current = next.cells;
    width = next.width;
    height = next.height;
  }
  return definitions;
}

function buildTShapes(): ShapeDefinition[] {
  const base: Cell[] = [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 1],
  ];
  const definitions: ShapeDefinition[] = [];
  let current = cellsFromTuples(base);
  let width = 3;
  let height = 2;
  for (let rotation = 0; rotation < 4; rotation += 1) {
    definitions.push(makeShape(`t-${rotation}`, current));
    const next = rotateCells(current, width, height);
    current = next.cells;
    width = next.width;
    height = next.height;
  }
  return definitions;
}

export function buildShapeLibrary(): ShapeDefinition[] {
  const single: ShapeDefinition = {
    id: 'single-1',
    cells: [{ row: 0, column: 0 }],
    width: 1,
    height: 1,
  };

  const horizontalLines = [2, 3, 4, 5].map(size => buildFullLine('hline', size));
  const verticalLines = [2, 3, 4, 5].map(size => buildVerticalLine(size));
  const squares = [2, 3].map(size => buildSquare(size));

  return [
    single,
    ...horizontalLines,
    ...verticalLines,
    ...squares,
    ...buildLShapes(),
    ...buildTShapes(),
  ];
}

const LIBRARY = buildShapeLibrary();

export function getShapeLibrary(): ShapeDefinition[] {
  return LIBRARY;
}

export function getShapeById(id: string): ShapeDefinition | undefined {
  return LIBRARY.find(shape => shape.id === id);
}