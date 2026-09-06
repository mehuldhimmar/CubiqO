import { buildShapeLibrary } from '../shapes';

describe('shape library', () => {
  const library = buildShapeLibrary();

  it('has a single-cell block', () => {
    expect(library.some(shape => shape.id === 'single-1')).toBe(true);
  });

  it('contains every required category', () => {
    const ids = library.map(shape => shape.id).join(',');
    expect(ids).toContain('hline');
    expect(ids).toContain('vline');
    expect(ids).toContain('square');
    expect(ids).toContain('l-');
    expect(ids).toContain('t-');
  });

  it('has unique ids', () => {
    const ids = library.map(shape => shape.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every shape has at least one connected cell', () => {
    for (const shape of library) {
      expect(shape.cells.length).toBeGreaterThan(0);
    }
  });

  it('width/height match the cell extents', () => {
    for (const shape of library) {
      const maxRow = Math.max(...shape.cells.map(cell => cell.row));
      const maxColumn = Math.max(...shape.cells.map(cell => cell.column));
      expect(shape.height).toBe(maxRow + 1);
      expect(shape.width).toBe(maxColumn + 1);
    }
  });
});