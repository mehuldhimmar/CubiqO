import { useCallback, useMemo, useRef, useState, type ElementRef } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import type { BoardCell, GameState } from '../../engine';
import { BOARD_SIZE, linesRequiredForLevel } from '../../engine';
import { targetCells } from '../../engine';
import { Board, type BoardViewHandle } from '../components/Board';
import { BlockTray, type DraggableBlockHandlers } from '../components/BlockTray';
import { ScorePanel } from '../components/ScorePanel';
import { BlockPiece, trayColor } from '../components/BlockPiece';
import { usePlacementPreview, type BoardLayout } from '../../hooks/usePlacementPreview';
import type { LevelCompleteInfo, PlaceOutcome } from '../../hooks/useGame';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';

const MAX_BOARD_SIZE = 420;
const FLOAT_CELL_SIZE = 26;
const FLOAT_PITCH = FLOAT_CELL_SIZE + 2;

interface GameScreenProps {
  game: GameState;
  selectedIndex: number | null;
  selectBlock: (index: number | null) => void;
  place: (blockIndex: number, origin: BoardCell) => PlaceOutcome;
  onLevelComplete: (info: LevelCompleteInfo) => void;
  onHome: () => void;
}

interface OverlayState {
  index: number;
  valid: boolean;
  cells: number[];
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm,
      paddingBottom: spacing.lg,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
    },
    topBar: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginBottom: spacing.sm,
    },
    homeButton: {
      backgroundColor: theme.surface,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
    },
    homeText: {
      color: theme.textSecondary,
      ...typography.badge,
    },
    boardArea: {
      width: '100%',
      flex: 1,
      minHeight: 220,
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: spacing.sm,
    },
    boardPulseWrap: {
      width: '100%',
      aspectRatio: 1,
      maxWidth: MAX_BOARD_SIZE,
      alignSelf: 'center',
    },
    floatingPiece: {
      position: 'absolute',
      left: 0,
      top: 0,
      zIndex: 20,
      elevation: 8,
    },
  });

export function GameScreen({
  game,
  selectedIndex,
  selectBlock,
  place,
  onLevelComplete,
  onHome,
}: GameScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const boardRef = useRef<BoardViewHandle>(null);
  const containerRef = useRef<ElementRef<typeof View>>(null);
  const dragIndex = useRef<number | null>(null);
  const lastOverlayKey = useRef<string>('');
  const containerOrigin = useRef({ x: 0, y: 0 });
  const pulse = useRef(new Animated.Value(1)).current;
  const position = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;

  const [boardLayout, setBoardLayout] = useState<BoardLayout | null>(null);
  const [boardFit, setBoardFit] = useState(0);
  const [overlay, setOverlay] = useState<OverlayState | null>(null);

  const resolvePlacement = usePlacementPreview(game.board);

  const onBoardAreaLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setBoardFit(Math.min(width, height, MAX_BOARD_SIZE));
  }, []);

  const animatePlacementPulse = useCallback(() => {
    Animated.sequence([
      Animated.timing(pulse, {
        toValue: 1.03,
        duration: 90,
        useNativeDriver: true,
      }),
      Animated.spring(pulse, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  }, [pulse]);

  const onDragStart = useCallback(
    (index: number, info: { pageX: number; pageY: number }) => {
      dragIndex.current = index;
      lastOverlayKey.current = '';
      containerRef.current?.measure((_x, _y, _w, _h, pageX, pageY) => {
        containerOrigin.current = { x: pageX, y: pageY };
        position.setValue({ x: info.pageX - pageX, y: info.pageY - pageY });
      });
      boardRef.current?.measure((_x, _y, width, height, pageX, pageY) => {
        setBoardLayout({ x: pageX, y: pageY, width, height });
      });
      setOverlay({ index, valid: false, cells: [] });
      selectBlock(index);
    },
    [selectBlock, position],
  );

  const onDragMove = useCallback(
    (x: number, y: number) => {
      const index = dragIndex.current;
      if (index === null) {
        return;
      }
      const { x: originX, y: originY } = containerOrigin.current;
      position.setValue({ x: x - originX, y: y - originY });
      const block = game.availableBlocks[index];
      if (!block || !boardLayout) {
        return;
      }
      const resolution = resolvePlacement(boardLayout, block, { x, y });
      const key = `${resolution.origin.row}:${resolution.origin.column}:${resolution.valid ? 1 : 0}`;
      if (key === lastOverlayKey.current) {
        return;
      }
      lastOverlayKey.current = key;
      const inside =
        x >= boardLayout.x &&
        x <= boardLayout.x + boardLayout.width &&
        y >= boardLayout.y &&
        y <= boardLayout.y + boardLayout.height;
      const cells = inside
        ? targetCells(block, resolution.origin).map(
            cell => cell.row * BOARD_SIZE + cell.column,
          )
        : [];
      setOverlay({ index, valid: inside ? resolution.valid : false, cells });
    },
    [game.availableBlocks, boardLayout, resolvePlacement, position],
  );

  const onDragEnd = useCallback(
    (x: number, y: number) => {
      const index = dragIndex.current;
      dragIndex.current = null;
      lastOverlayKey.current = '';
      position.setValue({ x: 0, y: 0 });
      if (index !== null) {
        const block = game.availableBlocks[index];
        if (block && boardLayout) {
          const resolution = resolvePlacement(boardLayout, block, { x, y });
          if (resolution.valid) {
            const outcome = place(index, resolution.origin);
            if (outcome.placed) {
              animatePlacementPulse();
              if (outcome.levelCompleted && outcome.levelCompleteInfo) {
                onLevelComplete(outcome.levelCompleteInfo);
              }
            }
          }
        }
      }
      setOverlay(null);
      selectBlock(null);
    },
    [
      game.availableBlocks,
      boardLayout,
      resolvePlacement,
      place,
      selectBlock,
      animatePlacementPulse,
      onLevelComplete,
      position,
    ],
  );

  const onDragCancel = useCallback(() => {
    dragIndex.current = null;
    lastOverlayKey.current = '';
    position.setValue({ x: 0, y: 0 });
    setOverlay(null);
    selectBlock(null);
  }, [position, selectBlock]);

  const activeBlock =
    overlay && game.availableBlocks[overlay.index] !== undefined
      ? game.availableBlocks[overlay.index]
      : null;

  const overlayCells = overlay && overlay.cells.length > 0 ? overlay.cells : undefined;
  const overlayValid = overlay ? overlay.valid : true;

  const handlers: DraggableBlockHandlers = {
    onDragStart,
    onDragMove,
    onDragEnd,
    onDragCancel,
  };

  const floatingPieceStyle =
    overlay && activeBlock
      ? {
          marginLeft: -(activeBlock.width * FLOAT_PITCH) / 2,
          marginTop: -(activeBlock.height * FLOAT_PITCH) / 2,
        }
      : undefined;

  return (
    <View ref={containerRef} style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
        scrollEnabled={overlay === null}
      >
        <View style={styles.topBar}>
          <Pressable accessibilityRole="button" onPress={onHome} style={styles.homeButton}>
            <Text style={styles.homeText}>Home</Text>
          </Pressable>
        </View>

        <ScorePanel
          score={game.score}
          bestScore={game.bestScore}
          combo={game.combo}
          level={game.level}
          linesClearedInLevel={game.linesClearedInLevel}
          linesForLevel={linesRequiredForLevel(game.level)}
        />

        <View style={styles.boardArea} onLayout={onBoardAreaLayout}>
          <Animated.View
            style={[
              styles.boardPulseWrap,
              boardFit > 0 ? { width: boardFit, height: boardFit, maxWidth: boardFit } : null,
              { transform: [{ scale: pulse }] },
            ]}
          >
            <Board ref={boardRef} board={game.board} overlayCells={overlayCells} overlayValid={overlayValid} />
          </Animated.View>
        </View>

        <BlockTray
          blocks={game.availableBlocks}
          selectedIndex={selectedIndex}
          {...handlers}
        />
      </ScrollView>

      {overlay && activeBlock ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.floatingPiece,
            {
              transform: [{ translateX: position.x }, { translateY: position.y }],
            },
            floatingPieceStyle,
          ]}
        >
          <BlockPiece
            definition={activeBlock}
            cellSize={FLOAT_CELL_SIZE}
            color={trayColor(overlay.index)}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}