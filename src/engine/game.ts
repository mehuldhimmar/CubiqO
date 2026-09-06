import { createEmptyBoard } from './board';
import { BOARD_SIZE } from './constants';
import { generateBlockSet } from './generator';
import { canPlace, placeBlock } from './placement';
import { clearLines } from './lines';
import { nextCombo, totalMoveScore } from './scoring';
import type { BoardCell, GameState, MoveResult, ShapeDefinition } from './types';

export type BlockGenerator = () => ShapeDefinition[];

export function startNewGame(
  bestScore: number = 0,
  generator: BlockGenerator = generateBlockSet,
): GameState {
  return {
    board: createEmptyBoard(),
    score: 0,
    bestScore,
    combo: 0,
    highestCombo: 0,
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
  if (!hasAnyValidMove(state)) {
    return { ...state, status: 'gameOver' };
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
    placed: false,
  });

  if (state.status === 'gameOver') {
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
  const score = state.score + gained;
  const highestCombo = Math.max(state.highestCombo, newCombo);
  const bestScore = Math.max(state.bestScore, score);

  const availableBlocks = remaining.length === 0 ? generator() : remaining;

  const nextState: GameState = {
    board: clearing.board,
    score,
    bestScore,
    combo: newCombo,
    highestCombo,
    availableBlocks,
    status: 'active',
  };

  return {
    state: checkGameOver(nextState),
    linesCleared: clearing.linesCleared,
    comboAfterMove: newCombo,
    scoreGained: gained,
    placed: true,
  };
}