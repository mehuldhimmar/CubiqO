import { memo, useMemo } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';
import type { ShapeDefinition } from '../../engine';
import { trayColor, BlockPiece } from './BlockPiece';
import { useTheme, type Palette, radius, spacing } from '../theme';

interface DragStartInfo {
  pageX: number;
  pageY: number;
}

export interface DraggableBlockHandlers {
  onDragStart: (index: number, info: DragStartInfo) => void;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: (x: number, y: number) => void;
  onDragCancel?: () => void;
}

interface DraggableBlockProps extends DraggableBlockHandlers {
  index: number;
  definition: ShapeDefinition;
  selected: boolean;
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    tray: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: theme.surface,
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      minHeight: 96,
      marginTop: spacing.md,
    },
    slot: {
      minWidth: 84,
      minHeight: 68,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.sm,
      backgroundColor: theme.surfaceAlt,
    },
    slotSelected: {
      borderWidth: 2,
      borderColor: theme.accent,
    },
    slotEmpty: {
      opacity: 0.35,
    },
    selected: {
      transform: [{ scale: 1.08 }],
    },
  });

export const DraggableBlock = memo(function DraggableBlockImpl({
  index,
  definition,
  selected,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragCancel,
}: DraggableBlockProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event: GestureResponderEvent) => {
          onDragStart(index, {
            pageX: event.nativeEvent.pageX,
            pageY: event.nativeEvent.pageY,
          });
        },
        onPanResponderMove: (event: GestureResponderEvent) => {
          onDragMove(event.nativeEvent.pageX, event.nativeEvent.pageY);
        },
        onPanResponderRelease: (event: GestureResponderEvent) => {
          onDragEnd(event.nativeEvent.pageX, event.nativeEvent.pageY);
        },
        onPanResponderTerminate: () => onDragCancel?.(),
        onPanResponderTerminationRequest: () => false,
      }),
    [index, onDragStart, onDragMove, onDragEnd, onDragCancel],
  );

  return (
    <View
      {...panResponder.panHandlers}
      style={[styles.slot, selected && styles.slotSelected]}
    >
      <BlockPiece
        definition={definition}
        cellSize={20}
        color={trayColor(index)}
        style={selected ? styles.selected : undefined}
      />
    </View>
  );
});

interface BlockTrayProps extends DraggableBlockHandlers {
  blocks: ShapeDefinition[];
  selectedIndex: number | null;
}

export function BlockTray({
  blocks,
  selectedIndex,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragCancel,
}: BlockTrayProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View style={styles.tray}>
      {blocks.map((block, index) => (
        <DraggableBlock
          key={`${block.id}-${index}`}
          index={index}
          definition={block}
          selected={selectedIndex === index}
          onDragStart={onDragStart}
          onDragMove={onDragMove}
          onDragEnd={onDragEnd}
          onDragCancel={onDragCancel}
        />
      ))}
      {Array.from({ length: Math.max(0, 3 - blocks.length) }).map((_, index) => (
        <View key={`empty-${index}`} style={[styles.slot, styles.slotEmpty]} />
      ))}
    </View>
  );
}