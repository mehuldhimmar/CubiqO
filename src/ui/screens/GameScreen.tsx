import { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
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

interface GameScreenProps {
  game: GameState;
  selectedIndex: number | null;
  selectBlock: (index: number | null) => void;
  place: (blockIndex: number, origin: BoardCell) => PlaceOutcome;
  onLevelComplete: (info: LevelCompleteInfo) => void;
  onHome: () => void;
}

interface DragState {
  index: number;
  x: number;
  y: number;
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
      aspectRatio: 1,
      alignSelf: 'center',
      maxWidth: 420,
    },
    boardPulseWrap: {
      flex: 1,
    },
    floatingPiece: {
      position: 'absolute',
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
  const [boardLayout, setBoardLayout] = useState<BoardLayout | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const pulse = useRef(new Animated.Value(1)).current;

  const resolvePlacement = usePlacementPreview(game.board);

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
      boardRef.current?.measure((_x, _y, width, height, pageX, pageY) => {
        setBoardLayout({ x: pageX, y: pageY, width, height });
      });
      setDrag({ index, x: info.pageX, y: info.pageY });
      selectBlock(index);
    },
    [selectBlock],
  );

  const onDragMove = useCallback((x: number, y: number) => {
    setDrag(current => (current ? { ...current, x, y } : current));
  }, []);

  const onDragEnd = useCallback(
    (x: number, y: number) => {
      if (!drag) {
        return;
      }
      const { index } = drag;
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
      setDrag(null);
      selectBlock(null);
    },
    [drag, game.availableBlocks, boardLayout, resolvePlacement, place, selectBlock, animatePlacementPulse, onLevelComplete],
  );

  const activeBlock =
    drag && game.availableBlocks[drag.index] !== undefined
      ? game.availableBlocks[drag.index]
      : null;

  let overlayCells: number[] | undefined;
  let overlayValid = true;

  if (activeBlock && drag && boardLayout) {
    const resolution = resolvePlacement(boardLayout, activeBlock, { x: drag.x, y: drag.y });
    overlayValid = resolution.valid;
    const inside =
      drag.x >= boardLayout.x &&
      drag.x <= boardLayout.x + boardLayout.width &&
      drag.y >= boardLayout.y &&
      drag.y <= boardLayout.y + boardLayout.height;
    if (inside) {
      overlayCells = targetCells(activeBlock, resolution.origin).map(
        cell => cell.row * BOARD_SIZE + cell.column,
      );
    }
  }

  const handlers: DraggableBlockHandlers = {
    onDragStart,
    onDragMove,
    onDragEnd,
  };

  return (
    <View style={styles.container}>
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

      <View style={styles.boardArea}>
        <Animated.View style={[styles.boardPulseWrap, { transform: [{ scale: pulse }] }]}>
          <Board ref={boardRef} board={game.board} overlayCells={overlayCells} overlayValid={overlayValid} />
        </Animated.View>
      </View>

      <BlockTray
        blocks={game.availableBlocks}
        selectedIndex={selectedIndex}
        {...handlers}
      />

      {activeBlock && drag ? (
        <View
          pointerEvents="none"
          style={[
            styles.floatingPiece,
            {
              left: drag.x - (activeBlock.width * 28) / 2,
              top: drag.y - (activeBlock.height * 28) / 2,
            },
          ]}
        >
          <BlockPiece definition={activeBlock} cellSize={26} color={trayColor(drag.index)} />
        </View>
      ) : null}
    </View>
  );
}