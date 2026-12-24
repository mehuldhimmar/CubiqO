import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from './keys';
import type { GameState } from '../engine';
import {
  createEmptyBoard,
  BOARD_SIZE,
  BLOCKS_PER_SET,
  clampLevel,
  MAX_MOVE_LIMIT,
  movesAllowedForLevel,
  STARTING_LEVEL,
  type GameOverReason,
} from '../engine';

export interface SavePayload {
  board: (0 | 1)[];
  score: number;
  combo: number;
  highestCombo: number;
  level?: number;
  linesClearedInLevel?: number;
  totalLinesCleared?: number;
  scoreAtLevelStart?: number;
  movesAllowed?: number;
  movesUsed?: number;
  gameOverReason?: GameOverReason;
  availableBlocks: NonNullable<GameState['availableBlocks']>;
  status: GameState['status'];
}

function isBoard(payload: unknown): payload is (0 | 1)[] {
  return (
    Array.isArray(payload) &&
    payload.length === BOARD_SIZE * BOARD_SIZE &&
    payload.every(cell => cell === 0 || cell === 1)
  );
}

function isShapeBlock(payload: unknown): boolean {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }
  const candidate = payload as { id?: unknown; cells?: unknown; width?: unknown; height?: unknown };
  return (
    typeof candidate.id === 'string' &&
    Array.isArray(candidate.cells) &&
    candidate.cells.every(
      cell =>
        typeof cell === 'object' &&
        cell !== null &&
        Number.isInteger((cell as { row?: unknown }).row) &&
        Number.isInteger((cell as { column?: unknown }).column),
    ) &&
    typeof candidate.width === 'number' &&
    typeof candidate.height === 'number'
  );
}

export function validateSavePayload(payload: unknown): payload is SavePayload {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }
  const candidate = payload as Partial<SavePayload>;
  const optionalInt = (value: unknown): boolean =>
    value === undefined ||
    (typeof value === 'number' && Number.isFinite(value));
  return (
    isBoard(candidate.board) &&
    typeof candidate.score === 'number' &&
    typeof candidate.combo === 'number' &&
    typeof candidate.highestCombo === 'number' &&
    optionalInt(candidate.level) &&
    optionalInt(candidate.linesClearedInLevel) &&
    optionalInt(candidate.totalLinesCleared) &&
    optionalInt(candidate.scoreAtLevelStart) &&
    optionalInt(candidate.movesAllowed) &&
    optionalInt(candidate.movesUsed) &&
    (candidate.gameOverReason === undefined ||
      candidate.gameOverReason === 'outOfMoves' ||
      candidate.gameOverReason === 'noValidPlacement') &&
    Array.isArray(candidate.availableBlocks) &&
    candidate.availableBlocks.length <= BLOCKS_PER_SET &&
    candidate.availableBlocks.every(isShapeBlock) &&
    (candidate.status === 'active' || candidate.status === 'gameOver')
  );
}

export function toSavePayload(state: GameState): SavePayload {
  return {
    board: state.board.slice(),
    score: state.score,
    combo: state.combo,
    highestCombo: state.highestCombo,
    level: state.level,
    linesClearedInLevel: state.linesClearedInLevel,
    totalLinesCleared: state.totalLinesCleared,
    scoreAtLevelStart: state.scoreAtLevelStart,
    movesAllowed: state.movesAllowed,
    movesUsed: state.movesUsed,
    gameOverReason: state.gameOverReason,
    availableBlocks: state.availableBlocks,
    status: state.status,
  };
}

export async function saveGame(state: GameState): Promise<void> {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.gameState,
      JSON.stringify(toSavePayload(state)),
    );
  } catch {
    // Persistence is best-effort offline; a failed write is non-fatal.
  }
}

export async function loadSavedGame(): Promise<GameState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.gameState);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!validateSavePayload(parsed)) {
      return null;
    }
    const level = clampLevel(parsed.level ?? STARTING_LEVEL);
    const movesAllowed =
      typeof parsed.movesAllowed === 'number' &&
      Number.isFinite(parsed.movesAllowed) &&
      parsed.movesAllowed > 0
        ? Math.min(Math.round(parsed.movesAllowed), MAX_MOVE_LIMIT)
        : movesAllowedForLevel(level);
    const movesUsed = Math.max(
      0,
      Math.min(Math.round(parsed.movesUsed ?? 0), movesAllowed),
    );
    const outOfMoves = movesUsed >= movesAllowed;
    return {
      board: parsed.board,
      score: parsed.score,
      combo: parsed.combo,
      highestCombo: parsed.highestCombo,
      bestScore: await loadBestScore(),
      level,
      linesClearedInLevel: parsed.linesClearedInLevel ?? 0,
      totalLinesCleared: parsed.totalLinesCleared ?? 0,
      scoreAtLevelStart: parsed.scoreAtLevelStart ?? 0,
      movesAllowed,
      movesUsed,
      gameOverReason: outOfMoves ? 'outOfMoves' : parsed.gameOverReason,
      availableBlocks: parsed.availableBlocks,
      status: outOfMoves ? 'gameOver' : parsed.status,
    };
  } catch {
    return null;
  }
}

export async function clearSave(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.gameState);
  } catch {
    // Best-effort removal; non-fatal.
  }
}

export async function saveBestScore(score: number): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.bestScore, String(score));
  } catch {
    // Best-effort persistence.
  }
}

export async function loadBestScore(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.bestScore);
    const parsed = raw === null ? 0 : Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

export function getDefaultState(bestScore: number, status: 'active' | 'gameOver'): GameState {
  return {
    board: createEmptyBoard(),
    score: 0,
    bestScore,
    combo: 0,
    highestCombo: 0,
    level: STARTING_LEVEL,
    linesClearedInLevel: 0,
    totalLinesCleared: 0,
    scoreAtLevelStart: 0,
    movesAllowed: movesAllowedForLevel(STARTING_LEVEL),
    movesUsed: 0,
    availableBlocks: [],
    status,
  };
}

export async function saveLevelProgress(level: number): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.currentLevel, String(clampLevel(level)));
  } catch {
    // Best-effort persistence.
  }
}

export async function loadLevelProgress(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.currentLevel);
    const parsed = raw === null ? STARTING_LEVEL : Number.parseInt(raw, 10);
    return clampLevel(parsed);
  } catch {
    return STARTING_LEVEL;
  }
}