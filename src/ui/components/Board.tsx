import { forwardRef, memo, useCallback, useMemo, useState, type ElementRef } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import type { Board as BoardData } from '../../engine';
import { BOARD_SIZE } from '../../engine';
import { Cell } from './Cell';
import { useTheme, colors, type Palette, radius } from '../theme';

const BOARD_PADDING = 12;

export type BoardViewHandle = ElementRef<typeof View>;

interface BoardProps {
  board: BoardData;
  filledColor?: string;
  overlayCells?: number[];
  overlayValid?: boolean;
  onPress?: (cellIndex: number) => void;
}

interface BoardGridProps {
  board: BoardData;
  filledColor?: string;
  cellSize: number;
  pitch: number;
  offset: number;
}

const BoardGrid = memo(function BoardGridImpl({
  board,
  filledColor,
  cellSize,
  pitch,
  offset,
}: BoardGridProps) {
  return (
    <>
      {board.map((value, index) => {
        const row = Math.floor(index / BOARD_SIZE);
        const column = index % BOARD_SIZE;
        return (
          <View
            key={index}
            style={[
              styles.cellSlot,
              { left: offset + column * pitch, top: offset + row * pitch },
            ]}
          >
            <Cell filled={value === 1} color={filledColor} size={cellSize} />
          </View>
        );
      })}
    </>
  );
});

interface BoardOverlayProps {
  overlayCells: number[];
  overlayValid: boolean;
  pitch: number;
  offset: number;
}

const BoardOverlay = memo(function BoardOverlayImpl({
  overlayCells,
  overlayValid,
  pitch,
  offset,
}: BoardOverlayProps) {
  return (
    <>
      {overlayCells.map(index => (
        <View
          key={`overlay-${index}`}
          pointerEvents="none"
          style={[
            styles.overlay,
            {
              width: pitch,
              height: pitch,
              left: offset + (index % BOARD_SIZE) * pitch,
              top: offset + Math.floor(index / BOARD_SIZE) * pitch,
            },
            overlayValid ? styles.overlayValid : styles.overlayInvalid,
          ]}
        />
      ))}
    </>
  );
});

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    board: {
      backgroundColor: theme.surfaceAlt,
      borderRadius: radius.md,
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

const styles = createStyles(colors);

export const Board = forwardRef<BoardViewHandle, BoardProps>(function BoardInner(
  { board, filledColor, overlayCells, overlayValid = true, onPress },
  ref,
) {
  const theme = useTheme();
  const boardStyles = useMemo(() => createStyles(theme), [theme]);
  const [boardWidth, setBoardWidth] = useState(0);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    setBoardWidth(event.nativeEvent.layout.width);
  }, []);

  const innerWidth = Math.max(0, boardWidth - BOARD_PADDING * 2);
  const cellSize = Math.max(0, Math.floor(innerWidth / BOARD_SIZE) - 2);
  const pitch = cellSize + 2;
  const gridSize = BOARD_SIZE * pitch;
  // Center the grid within the inner area, then shift by padding so absolute
  // positions are relative to the View's top-left (outside the padding box).
  const centerOffset = Math.max(0, (innerWidth - gridSize) / 2);
  const offset = BOARD_PADDING + centerOffset;

  return (
    <View ref={ref} style={boardStyles.board} onLayout={onLayout}>
      <BoardGrid
        board={board}
        filledColor={filledColor}
        cellSize={cellSize}
        pitch={pitch}
        offset={offset}
      />
      {overlayCells ? (
        <BoardOverlay
          overlayCells={overlayCells}
          overlayValid={overlayValid}
          pitch={pitch}
          offset={offset}
        />
      ) : null}
      {typeof onPress === 'function' && cellSize > 0 ? (
        <View
          style={StyleSheet.absoluteFill}
          onStartShouldSetResponder={() => true}
          onResponderRelease={event => {
            const { locationX, locationY } = event.nativeEvent;
            const column = Math.min(BOARD_SIZE - 1, Math.max(0, Math.floor((locationX - offset) / pitch)));
            const row = Math.min(BOARD_SIZE - 1, Math.max(0, Math.floor((locationY - offset) / pitch)));
            onPress(row * BOARD_SIZE + column);
          }}
        />
      ) : null}
    </View>
  );
});