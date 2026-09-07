import { forwardRef, useCallback, useMemo, useState, type ElementRef } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import type { Board as BoardData } from '../../engine';
import { BOARD_SIZE } from '../../engine';
import { Cell } from './Cell';
import { useTheme, type Palette, radius, spacing } from '../theme';

export type BoardViewHandle = ElementRef<typeof View>;

interface BoardProps {
  board: BoardData;
  filledColor?: string;
  overlayCells?: number[];
  overlayValid?: boolean;
  onPress?: (cellIndex: number) => void;
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    board: {
      backgroundColor: theme.surfaceAlt,
      borderRadius: radius.md,
      padding: spacing.xs,
      aspectRatio: 1,
      width: '100%',
      position: 'relative',
    },
    cellSlot: {
      position: 'absolute',
    },
    overlay: {
      position: 'absolute',
      borderRadius: 6,
    },
    overlayValid: {
      backgroundColor: 'rgba(87,217,163,0.75)',
    },
    overlayInvalid: {
      backgroundColor: 'rgba(255,107,107,0.75)',
    },
  });

export const Board = forwardRef<BoardViewHandle, BoardProps>(function BoardInner(
  { board, filledColor, overlayCells, overlayValid = true, onPress },
  ref,
) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [boardWidth, setBoardWidth] = useState(0);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    setBoardWidth(event.nativeEvent.layout.width);
  }, []);

  const innerWidth = Math.max(0, boardWidth - spacing.xs * 2);
  const cellSize = Math.max(0, Math.floor(innerWidth / BOARD_SIZE) - 2);

  return (
    <View ref={ref} style={styles.board} onLayout={onLayout}>
      {board.map((value, index) => {
        const row = Math.floor(index / BOARD_SIZE);
        const column = index % BOARD_SIZE;
        return (
          <View
            key={index}
            style={[styles.cellSlot, { left: column * (cellSize + 2), top: row * (cellSize + 2) }]}
          >
            <Cell filled={value === 1} color={filledColor} size={cellSize} />
          </View>
        );
      })}
      {overlayCells
        ? overlayCells.map(index => (
            <View
              key={`overlay-${index}`}
              pointerEvents="none"
              style={[
                styles.overlay,
                {
                  width: cellSize + 2,
                  height: cellSize + 2,
                  left: (index % BOARD_SIZE) * (cellSize + 2),
                  top: Math.floor(index / BOARD_SIZE) * (cellSize + 2),
                },
                overlayValid ? styles.overlayValid : styles.overlayInvalid,
              ]}
            />
          ))
        : null}
      {typeof onPress === 'function' && cellSize > 0 ? (
        <View
          style={StyleSheet.absoluteFill}
          onStartShouldSetResponder={() => true}
          onResponderRelease={event => {
            const { locationX, locationY } = event.nativeEvent;
            const column = Math.min(BOARD_SIZE - 1, Math.floor(locationX / (cellSize + 2)));
            const row = Math.min(BOARD_SIZE - 1, Math.floor(locationY / (cellSize + 2)));
            onPress(row * BOARD_SIZE + column);
          }}
        />
      ) : null}
    </View>
  );
});