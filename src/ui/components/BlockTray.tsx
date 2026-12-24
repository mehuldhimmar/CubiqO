import { memo, useCallback, useEffect, useMemo, useRef, useState, type ElementRef } from 'react';
import {
  PanResponder,
  StyleSheet,
  useWindowDimensions,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import type { ShapeDefinition } from '../../engine';
import { trayColor, BlockPiece } from './BlockPiece';
import { useTheme, type Palette, radius, spacing } from '../theme';

interface DragStartInfo {
  pageX: number;
  pageY: number;
}

export interface TraySlotLayout {
  centerX: number;
  centerY: number;
  cellSize: number;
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
  hidden: boolean;
  cellSize: number;
  onSlotRef: (index: number, node: ElementRef<typeof View> | null) => void;
  onSlotLayout: (index: number) => void;
}

const TRAY_PAD_H = spacing.sm + 2;
const TRAY_GAP = spacing.sm + 2;
const SLOT_PAD = 8;

const createStyles = (theme: Palette, compact: boolean, slotHeight: number) =>
  StyleSheet.create({
    tray: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: TRAY_GAP,
      backgroundColor: theme.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.line,
      paddingVertical: compact ? spacing.sm : spacing.sm + 4,
      paddingHorizontal: TRAY_PAD_H,
      marginTop: compact ? spacing.sm : spacing.sm + 4,
      overflow: 'hidden',
    },
    slot: {
      flex: 1,
      minWidth: 0,
      height: slotHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.sm,
      backgroundColor: theme.surfaceAlt,
      borderWidth: 0,
      borderColor: 'transparent',
      padding: SLOT_PAD / 2,
      overflow: 'hidden',
    },
    slotSelected: {
      borderWidth: 2,
      borderColor: theme.accent,
    },
    slotEmpty: {
      opacity: 0.35,
    },
    selected: {
      opacity: 1,
      transform: [{ scale: 1.06 }],
    },
    normalPiece: {
      opacity: 1,
      transform: [{ scale: 1 }],
    },
  });

export function computeTrayCellSize(
  definition: ShapeDefinition,
  slotWidth: number,
  slotHeight: number,
): number {
  if (slotWidth <= 0 || slotHeight <= 0) {
    return 14;
  }
  const availW = Math.max(1, slotWidth - SLOT_PAD);
  const availH = Math.max(1, slotHeight - SLOT_PAD);
  const maxPitchW = availW / Math.max(definition.width, 1);
  const maxPitchH = availH / Math.max(definition.height, 1);
  const pitch = Math.floor(Math.min(maxPitchW, maxPitchH));
  return Math.max(8, Math.min(20, pitch - 2));
}

export const DraggableBlock = memo(function DraggableBlockImpl({
  index,
  definition,
  selected,
  hidden,
  cellSize,
  onSlotRef,
  onSlotLayout,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragCancel,
}: DraggableBlockProps) {
  const theme = useTheme();
  const { height } = useWindowDimensions();
  const compact = height < 680;
  const slotHeight = compact ? 70 : 82;
  const styles = useMemo(() => createStyles(theme, compact, slotHeight), [theme, compact, slotHeight]);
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

  const setRef = useCallback(
    (node: ElementRef<typeof View> | null) => {
      onSlotRef(index, node);
    },
    [index, onSlotRef],
  );

  const handleLayout = useCallback(() => {
    onSlotLayout(index);
  }, [index, onSlotLayout]);

  return (
    <View
      ref={setRef}
      onLayout={handleLayout}
      {...panResponder.panHandlers}
      style={[styles.slot, selected && styles.slotSelected]}
    >
      {hidden ? null : (
        <BlockPiece
          definition={definition}
          cellSize={cellSize}
          color={trayColor(index)}
          style={selected ? styles.selected : styles.normalPiece}
        />
      )}
    </View>
  );
});

interface BlockTrayProps extends DraggableBlockHandlers {
  blocks: ShapeDefinition[];
  selectedIndex: number | null;
  draggingIndex?: number | null;
  onSlotLayoutChange?: (index: number, layout: TraySlotLayout) => void;
}

export function BlockTray({
  blocks,
  selectedIndex,
  draggingIndex = null,
  onSlotLayoutChange,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragCancel,
}: BlockTrayProps) {
  const theme = useTheme();
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const compact = winHeight < 680;
  const slotHeight = compact ? 70 : 82;
  const [trayWidth, setTrayWidth] = useState(0);
  const styles = useMemo(() => createStyles(theme, compact, slotHeight), [theme, compact, slotHeight]);
  const slotRefs = useRef<Array<ElementRef<typeof View> | null>>([]);
  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;

  const effectiveWidth = trayWidth > 0 ? trayWidth : Math.max(0, winWidth - spacing.md * 2);
  const slotWidth = Math.max(0, (effectiveWidth - TRAY_PAD_H * 2 - TRAY_GAP * 2) / 3);
  const slotWidthRef = useRef(slotWidth);
  slotWidthRef.current = slotWidth;

  const measureSlot = useCallback(
    (index: number) => {
      if (!onSlotLayoutChange) {
        return;
      }
      const node = slotRefs.current[index];
      const block = blocksRef.current[index];
      if (!node || !block) {
        return;
      }
      node.measure((_x, _y, width, height, pageX, pageY) => {
        if (
          width > 0 &&
          height > 0 &&
          Number.isFinite(pageX) &&
          Number.isFinite(pageY)
        ) {
          onSlotLayoutChange(index, {
            centerX: pageX + width / 2,
            centerY: pageY + height / 2,
            cellSize: computeTrayCellSize(block, width, height),
          });
        }
      });
    },
    [onSlotLayoutChange],
  );

  const measureAllSlots = useCallback(() => {
    for (let i = 0; i < blocksRef.current.length; i += 1) {
      measureSlot(i);
    }
  }, [measureSlot]);

  useEffect(() => {
    const frame = requestAnimationFrame(measureAllSlots);
    return () => cancelAnimationFrame(frame);
  }, [blocks, trayWidth, slotHeight, measureAllSlots]);

  const onSlotRef = useCallback((index: number, node: ElementRef<typeof View> | null) => {
    slotRefs.current[index] = node;
  }, []);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      setTrayWidth(event.nativeEvent.layout.width);
      requestAnimationFrame(measureAllSlots);
    },
    [measureAllSlots],
  );

  return (
    <View style={styles.tray} onLayout={onLayout}>
      {blocks.map((block, index) => (
        <DraggableBlock
          key={`${block.id}-${index}`}
          index={index}
          definition={block}
          selected={selectedIndex === index}
          hidden={draggingIndex === index}
          cellSize={computeTrayCellSize(block, slotWidth, slotHeight)}
          onSlotRef={onSlotRef}
          onSlotLayout={measureSlot}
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