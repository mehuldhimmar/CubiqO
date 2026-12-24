import { createEmptyBoard } from './board';
import { BOARD_SIZE } from './constants';
import { generateBlockSet } from './generator';
import {
  clampLevel,
  linesRequiredForLevel,
  MAX_LEVEL,
  movesAllowedForLevel,
  STARTING_LEVEL,
} from './levels';
import { canPlace, placeBlock } from './placement';
import { clearLines } from './lines';
import { nextCombo, totalMoveScore } from './scoring';
import type { BoardCell, GameState, MoveResult, ShapeDefinition } from './types';

export type BlockGenerator = () => ShapeDefinition[];

export function startNewGame(
  bestScore: number = 0,
  generator: BlockGenerator = generateBlockSet,
  level: number = STARTING_LEVEL,
  initialScore: number = 0,
): GameState {
  const startingLevel = clampLevel(level);
  const safeScore = Math.max(0, initialScore);
  return {
    board: createEmptyBoard(),
    score: safeScore,
    bestScore: Math.max(bestScore, safeScore),
    combo: 0,
    highestCombo: 0,
    level: startingLevel,
    linesClearedInLevel: 0,
    totalLinesCleared: 0,
    scoreAtLevelStart: safeScore,
    movesAllowed: movesAllowedForLevel(startingLevel),
    movesUsed: 0,
    gameOverReason: undefined,
    availableBlocks: generator(),
    status: 'active',
  };
}

function removeBlockFromTray(
  blocks: ShapeDefinition[],
  blockIndex: number,
): ShapeDefinition[] {
  return blocks.filter((_, index) => index !== blockIndex);
}

export function hasAnyValidMove(state: GameState): boolean {
  for (const block of state.availableBlocks) {
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let column = 0; column < BOARD_SIZE; column += 1) {
        if (canPlace(state.board, block, { row, column })) {
          return true;
        }
      }
    }
  }
  return false;
}

export function checkGameOver(state: GameState): GameState {
  if (state.status === 'gameOver') {
    return state;
  }
  if (state.movesUsed >= state.movesAllowed) {
    return { ...state, status: 'gameOver', gameOverReason: 'outOfMoves' };
  }
  if (!hasAnyValidMove(state)) {
    return { ...state, status: 'gameOver', gameOverReason: 'noValidPlacement' };
  }
  return state;
}

export function applyMove(
  state: GameState,
  blockIndex: number,
  origin: BoardCell,
  generator: BlockGenerator = generateBlockSet,
): MoveResult {
  const noOpResult = (): MoveResult => ({
    state,
    linesCleared: 0,
    comboAfterMove: state.combo,
    scoreGained: 0,
    levelScore: 0,
    placed: false,
    levelCompleted: false,
    outOfMoves: state.status === 'gameOver' || state.movesUsed >= state.movesAllowed,
    movesUsed: state.movesUsed,
    movesRemaining: Math.max(0, state.movesAllowed - state.movesUsed),
    newLevel: state.level,
  });

  if (state.status === 'gameOver' || state.movesUsed >= state.movesAllowed) {
    return noOpResult();
  }

  const block = state.availableBlocks[blockIndex];
  if (!block || !canPlace(state.board, block, origin)) {
    return noOpResult();
  }

  const placedBoard = placeBlock(state.board, block, origin);
  const clearing = clearLines(placedBoard);

  const newCombo = nextCombo(state.combo, clearing.linesCleared);
  const cellCount = block.cells.length;
  const gained = totalMoveScore(cellCount, clearing.linesCleared, newCombo);

  const remaining = removeBlockFromTray(state.availableBlocks, blockIndex);
  let level = state.level;
  let linesClearedInLevel = state.linesClearedInLevel + clearing.linesCleared;
  let levelCompleted = false;
  while (level < MAX_LEVEL && linesClearedInLevel >= linesRequiredForLevel(level)) {
    linesClearedInLevel -= linesRequiredForLevel(level);
    level += 1;
    levelCompleted = true;
  }

  const score = state.score + gained;
  const highestCombo = Math.max(state.highestCombo, newCombo);
  const bestScore = Math.max(state.bestScore, score);
  const totalLinesCleared = state.totalLinesCleared + clearing.linesCleared;
  const levelScore = score - state.scoreAtLevelStart;
  const movesUsed = state.movesUsed + 1;

  const regenerateTray = levelCompleted || remaining.length === 0;
  const availableBlocks = regenerateTray ? generator() : remaining;

  const nextState: GameState = {
    board: levelCompleted ? createEmptyBoard() : clearing.board,
    score,
    bestScore,
    combo: levelCompleted ? 0 : newCombo,
    highestCombo,
    level,
    linesClearedInLevel,
    totalLinesCleared,
    scoreAtLevelStart: levelCompleted ? score : state.scoreAtLevelStart,
    movesAllowed: levelCompleted ? movesAllowedForLevel(level) : state.movesAllowed,
    movesUsed: levelCompleted ? 0 : movesUsed,
    gameOverReason: undefined,
    availableBlocks,
    status: 'active',
  };

  return {
    state: levelCompleted ? nextState : checkGameOver(nextState),
    linesCleared: clearing.linesCleared,
    comboAfterMove: newCombo,
    scoreGained: gained,
    levelScore,
    placed: true,
    levelCompleted,
    outOfMoves: !levelCompleted && movesUsed >= state.movesAllowed,
    movesUsed: levelCompleted ? 0 : movesUsed,
    movesRemaining: levelCompleted
      ? movesAllowedForLevel(level)
      : Math.max(0, state.movesAllowed - movesUsed),
    newLevel: level,
  };
}
