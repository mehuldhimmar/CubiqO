import { useCallback, useEffect, useMemo, useRef, useState, type ElementRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import type { BoardCell, GameState, ShapeDefinition } from '../../engine';
import { linesRequiredForLevel } from '../../engine';
import { Board, type BoardViewHandle } from '../components/Board';
import { BlockTray, type DraggableBlockHandlers } from '../components/BlockTray';
import { GameTopBar } from '../components/GameTopBar';
import { BlockPiece, trayColor } from '../components/BlockPiece';
import {
  computeBoardGeometry,
  usePlacementPreview,
  type BoardLayout,
} from '../../hooks/usePlacementPreview';
import type { LevelCompleteInfo, PlaceOutcome } from '../../hooks/useGame';
import { useTheme, type Palette, spacing } from '../theme';
import { BannerAdSlot } from '../../ads/BannerAdSlot';

const MAX_BOARD_SIZE = 420;
const FLOAT_CELL_SIZE = 26;
const FLOAT_PITCH = FLOAT_CELL_SIZE + 2;
const SNAP_DURATION = 130;
const RETURN_DURATION = 150;

interface GameScreenProps {
  game: GameState;
  selectedIndex: number | null;
  selectBlock: (index: number | null) => void;
  place: (blockIndex: number, origin: BoardCell) => PlaceOutcome;
  onLevelComplete: (info: LevelCompleteInfo) => void;
}

interface DragPieceState {
  index: number;
  block: ShapeDefinition;
  cellSize: number;
  pitch: number;
}

interface OverlayState {
  cells: number[];
  valid: boolean;
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      paddingHorizontal: spacing.md,
      paddingTop: spacing.xs,
      paddingBottom: spacing.xs,
      overflow: 'hidden',
    },
    content: {
      flex: 1,
      minHeight: 0,
    },
    boardArea: {
      width: '100%',
      flex: 1,
      minHeight: 120,
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: spacing.xs,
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
    adWrap: {
      width: '100%',
      alignItems: 'center',
      paddingTop: spacing.xs,
    },
  });

export function GameScreen({
  game,
  selectedIndex,
  selectBlock,
  place,
  onLevelComplete,
}: GameScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const boardRef = useRef<BoardViewHandle>(null);
  const containerRef = useRef<ElementRef<typeof View>>(null);
  const dragIndex = useRef<number | null>(null);
  const lastOverlayKey = useRef<string>('');
  const containerOrigin = useRef({ x: 0, y: 0 });
  const boardLayoutRef = useRef<BoardLayout | null>(null);
  const dragStartPosition = useRef({ x: 0, y: 0 });
  const settleAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const pulseAnimating = useRef(false);
  const measureFrame = useRef<number | null>(null);
  const pulse = useRef(new Animated.Value(1)).current;
  const position = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const pieceOpacity = useRef(new Animated.Value(1)).current;

  const [boardFit, setBoardFit] = useState(0);
  const [dragPiece, setDragPiece] = useState<DragPieceState | null>(null);
  const dragPieceRef = useRef<DragPieceState | null>(null);
  const [floatingVisible, setFloatingVisible] = useState(false);
  const showFloatingFrame = useRef<number | null>(null);
  const [overlay, setOverlay] = useState<OverlayState | null>(null);

  const cancelShowFloating = useCallback(() => {
    if (showFloatingFrame.current !== null) {
      cancelAnimationFrame(showFloatingFrame.current);
      showFloatingFrame.current = null;
    }
  }, []);

  const resolvePlacement = usePlacementPreview(game.board);

  const measureLayouts = useCallback((deferred: boolean) => {
    const run = () => {
      measureFrame.current = null;
      containerRef.current?.measure((_x, _y, _w, _h, pageX, pageY) => {
        containerOrigin.current = { x: pageX, y: pageY };
      });
      if (!pulseAnimating.current) {
        boardRef.current?.measure((_x, _y, width, height, pageX, pageY) => {
          if (width > 0 && height > 0) {
            boardLayoutRef.current = { x: pageX, y: pageY, width, height };
          }
        });
      }
    };
    if (measureFrame.current !== null) {
      cancelAnimationFrame(measureFrame.current);
      measureFrame.current = null;
    }
    if (deferred) {
      measureFrame.current = requestAnimationFrame(run);
    } else {
      run();
    }
  }, []);

  useEffect(() => {
    measureLayouts(true);
    return () => {
      if (measureFrame.current !== null) {
        cancelAnimationFrame(measureFrame.current);
        measureFrame.current = null;
      }
    };
  }, [boardFit, measureLayouts]);

  useEffect(() => {
    if (!floatingVisible && !dragPiece && !settleAnimation.current) {
      position.setValue({ x: 0, y: 0 });
      pieceOpacity.setValue(1);
    }
  }, [floatingVisible, dragPiece, position, pieceOpacity]);

  useEffect(() => cancelShowFloating, [cancelShowFloating]);

  const onBoardAreaLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      setBoardFit(Math.min(width, height, MAX_BOARD_SIZE));
      measureLayouts(true);
    },
    [measureLayouts],
  );

  const animatePlacementPulse = useCallback(() => {
    pulseAnimating.current = true;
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
    ]).start(() => {
      pulseAnimating.current = false;
      measureLayouts(true);
    });
  }, [pulse, measureLayouts]);

  const startSettleAnimation = useCallback(
    (target: { x: number; y: number }, snapped: boolean) => {
      settleAnimation.current?.stop();
      const duration = snapped ? SNAP_DURATION : RETURN_DURATION;
      const animation = Animated.parallel([
        Animated.timing(position, {
          toValue: target,
          duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(pieceOpacity, {
          toValue: 0,
          duration,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]);
      settleAnimation.current = animation;
      animation.start(({ finished }) => {
        if (settleAnimation.current !== animation) {
          return;
        }
        settleAnimation.current = null;
        if (!finished) {
          return;
        }
        dragPieceRef.current = null;
        cancelShowFloating();
        setFloatingVisible(false);
        setDragPiece(null);
      });
    },
    [cancelShowFloating, position, pieceOpacity],
  );

  const onDragStart = useCallback(
    (index: number, info: { pageX: number; pageY: number }) => {
      settleAnimation.current?.stop();
      settleAnimation.current = null;
      cancelShowFloating();
      pieceOpacity.setValue(1);
      measureLayouts(false);

      dragIndex.current = index;
      lastOverlayKey.current = '';

      const block = game.availableBlocks[index];
      const geometry = boardLayoutRef.current
        ? computeBoardGeometry(boardLayoutRef.current)
        : null;
      const pitch = geometry && geometry.pitch > 0 ? geometry.pitch : FLOAT_PITCH;
      const cellSize = geometry && geometry.cellSize > 0 ? geometry.cellSize : FLOAT_CELL_SIZE;
      const initial = {
        x: info.pageX - containerOrigin.current.x,
        y: info.pageY - containerOrigin.current.y,
      };
      dragStartPosition.current = initial;
      position.setValue(initial);

      const nextPiece: DragPieceState | null = block
        ? { index, block, cellSize, pitch }
        : null;
      dragPieceRef.current = nextPiece;
      setFloatingVisible(false);
      setDragPiece(nextPiece);
      if (nextPiece) {
        showFloatingFrame.current = requestAnimationFrame(() => {
          showFloatingFrame.current = null;
          if (dragPieceRef.current === nextPiece) {
            setFloatingVisible(true);
          }
        });
      }
      setOverlay(null);
      selectBlock(index);
    },
    [game.availableBlocks, cancelShowFloating, measureLayouts, pieceOpacity, position, selectBlock],
  );

  const onDragMove = useCallback(
    (x: number, y: number) => {
      const index = dragIndex.current;
      const piece = dragPieceRef.current;
      if (index === null || !piece) {
        return;
      }
      const { x: originX, y: originY } = containerOrigin.current;
      position.setValue({ x: x - originX, y: y - originY });

      const layout = boardLayoutRef.current;
      if (!layout) {
        return;
      }
      const resolution = resolvePlacement(layout, piece.block, { x, y });
      const key = `${index}:${resolution.origin.row}:${resolution.origin.column}:${resolution.overBoard ? 1 : 0}:${resolution.valid ? 1 : 0}`;
      if (key === lastOverlayKey.current) {
        return;
      }
      lastOverlayKey.current = key;
      setOverlay(
        resolution.overBoard ? { cells: resolution.cells, valid: resolution.valid } : null,
      );
    },
    [resolvePlacement, position],
  );

  const onDragEnd = useCallback(
    (x: number, y: number) => {
      const index = dragIndex.current;
      dragIndex.current = null;
      lastOverlayKey.current = '';
      const piece = dragPieceRef.current;
      const { x: originX, y: originY } = containerOrigin.current;
      position.setValue({ x: x - originX, y: y - originY });
      setOverlay(null);
      selectBlock(null);

      const layout = boardLayoutRef.current;
      if (index !== null && piece && layout) {
        const resolution = resolvePlacement(layout, piece.block, { x, y });
        if (resolution.valid) {
          const outcome = place(index, resolution.origin);
          if (outcome.placed) {
            const geometry = computeBoardGeometry(layout);
            startSettleAnimation(
              {
                x:
                  geometry.pageX +
                  geometry.offset +
                  resolution.origin.column * geometry.pitch -
                  originX +
                  (piece.block.width * geometry.pitch) / 2,
                y:
                  geometry.pageY +
                  geometry.offset +
                  resolution.origin.row * geometry.pitch -
                  originY +
                  (piece.block.height * geometry.pitch) / 2,
              },
              true,
            );
            animatePlacementPulse();
            if (outcome.levelCompleted && outcome.levelCompleteInfo) {
              onLevelComplete(outcome.levelCompleteInfo);
            }
            return;
          }
        }
      }

      if (piece) {
        startSettleAnimation(dragStartPosition.current, false);
      } else {
        position.setValue({ x: 0, y: 0 });
      }
    },
    [
      resolvePlacement,
      place,
      selectBlock,
      startSettleAnimation,
      animatePlacementPulse,
      onLevelComplete,
      position,
    ],
  );

  const onDragCancel = useCallback(() => {
    dragIndex.current = null;
    lastOverlayKey.current = '';
    setOverlay(null);
    selectBlock(null);
    if (dragPieceRef.current) {
      startSettleAnimation(dragStartPosition.current, false);
    } else {
      position.setValue({ x: 0, y: 0 });
    }
  }, [selectBlock, startSettleAnimation, position]);

  const overlayCells = overlay && overlay.cells.length > 0 ? overlay.cells : undefined;
  const overlayValid = overlay ? overlay.valid : true;

  const handlers: DraggableBlockHandlers = {
    onDragStart,
    onDragMove,
    onDragEnd,
    onDragCancel,
  };

  const floatingPieceStyle = dragPiece
    ? {
        marginLeft: -(dragPiece.block.width * dragPiece.pitch) / 2,
        marginTop: -(dragPiece.block.height * dragPiece.pitch) / 2,
      }
    : undefined;

  return (
    <View ref={containerRef} style={styles.container}>
      <View style={styles.content}>
        <GameTopBar
          level={game.level}
          movesRemaining={Math.max(0, game.movesAllowed - game.movesUsed)}
          linesClearedInLevel={game.linesClearedInLevel}
          targetLines={linesRequiredForLevel(game.level)}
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
      </View>

      <View style={styles.adWrap}>
        <BannerAdSlot slot="game" />
      </View>

      {floatingVisible && dragPiece ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.floatingPiece,
            {
              transform: [{ translateX: position.x }, { translateY: position.y }],
              opacity: pieceOpacity,
            },
            floatingPieceStyle,
          ]}
        >
          <BlockPiece
            definition={dragPiece.block}
            cellSize={dragPiece.cellSize}
            color={trayColor(dragPiece.index)}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}
