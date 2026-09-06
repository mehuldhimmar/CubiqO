import { StyleSheet, View } from 'react-native';
import type { ShapeDefinition } from '../../engine';
import { Cell } from './Cell';
import { colors } from '../theme';

interface BlockPieceProps {
  definition: ShapeDefinition;
  cellSize?: number;
  color: string;
  ghost?: boolean;
}

export function BlockCellGrid({
  definition,
  cellSize = 26,
  color,
  ghost = false,
}: BlockPieceProps) {
  const cells: Array<{ row: number; column: number }> = [];
  for (let row = 0; row < definition.height; row += 1) {
    for (let column = 0; column < definition.width; column += 1) {
      if (definition.cells.some(cell => cell.row === row && cell.column === column)) {
        cells.push({ row, column });
      }
    }
  }

  return (
    <View
      style={[
        styles.wrapper,
        { width: definition.width * (cellSize + 2), height: definition.height * (cellSize + 2) },
      ]}
    >
      {cells.map((cell, index) => (
        <View
          key={index}
          style={[
            styles.absoluteCell,
            { left: cell.column * (cellSize + 2), top: cell.row * (cellSize + 2) },
          ]}
        >
          <Cell filled size={cellSize} color={ghost ? undefined : color} />
        </View>
      ))}
    </View>
  );
}

export function BlockPiece({
  definition,
  cellSize = 26,
  color,
  ghost = false,
  style,
}: BlockPieceProps & { style?: object }) {
  return (
    <View style={style}>
      <BlockCellGrid definition={definition} cellSize={cellSize} color={color} ghost={ghost} />
    </View>
  );
}

export function trayColor(index: number): string {
  return colors.blockPalette[index % colors.blockPalette.length];
}

const styles = StyleSheet.create({
  wrapper: {
    opacity: 1,
  },
  absoluteCell: {
    position: 'absolute',
  },
});