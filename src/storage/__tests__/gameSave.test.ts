import AsyncStorage from '@react-native-async-storage/async-storage';
import { createEmptyBoard, movesAllowedForLevel, setCell } from '../../engine';
import { STORAGE_KEYS } from '../keys';
import type { GameState } from '../../engine';
import {
  clearSave,
  loadSavedGame,
  saveGame,
  toSavePayload,
  validateSavePayload,
} from '../gameSave';

jest.mock('@react-native-async-storage/async-storage', () => {
  const store: Record<string, string> = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key: string) => store[key] ?? null),
      setItem: jest.fn(async (key: string, value: string) => {
        store[key] = String(value);
      }),
      removeItem: jest.fn(async (key: string) => {
        delete store[key];
      }),
      clear: jest.fn(async () => {
        for (const key of Object.keys(store)) {
          delete store[key];
        }
      }),
    },
  };
});

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    board: createEmptyBoard(),
    score: 120,
    bestScore: 300,
    combo: 1,
    highestCombo: 2,
    level: 3,
    linesClearedInLevel: 1,
    totalLinesCleared: 6,
    scoreAtLevelStart: 80,
    movesAllowed: movesAllowedForLevel(3),
    movesUsed: 4,
    availableBlocks: [
      { id: 'single-1', cells: [{ row: 0, column: 0 }], width: 1, height: 1 },
    ],
    status: 'active',
    ...overrides,
  };
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('move state persistence', () => {
  it('round-trips movesAllowed, movesUsed and gameOverReason', async () => {
    const state = makeState({ gameOverReason: 'outOfMoves', status: 'gameOver' });
    await saveGame(state);
    const loaded = await loadSavedGame();
    expect(loaded).not.toBeNull();
    expect(loaded?.movesAllowed).toBe(state.movesAllowed);
    expect(loaded?.movesUsed).toBe(4);
    expect(loaded?.gameOverReason).toBe('outOfMoves');
    expect(loaded?.status).toBe('gameOver');
  });

  it('defaults missing move fields for legacy saves', async () => {
    const legacy = toSavePayload(makeState());
    delete legacy.movesAllowed;
    delete legacy.movesUsed;
    delete legacy.gameOverReason;
    await AsyncStorage.setItem(STORAGE_KEYS.gameState, JSON.stringify(legacy));

    const loaded = await loadSavedGame();
    expect(loaded?.movesAllowed).toBe(movesAllowedForLevel(3));
    expect(loaded?.movesUsed).toBe(0);
    expect(loaded?.status).toBe('active');
  });

  it('normalizes a corrupted active save with no moves remaining', async () => {
    const payload = toSavePayload(makeState({ movesAllowed: 5, movesUsed: 5 }));
    await AsyncStorage.setItem(STORAGE_KEYS.gameState, JSON.stringify(payload));

    const loaded = await loadSavedGame();
    expect(loaded?.status).toBe('gameOver');
    expect(loaded?.gameOverReason).toBe('outOfMoves');
    expect(loaded?.movesUsed).toBe(5);
  });

  it('rejects invalid move fields in saved payloads', () => {
    const payload = toSavePayload(makeState());
    expect(validateSavePayload({ ...payload, movesUsed: '4' })).toBe(false);
    expect(validateSavePayload({ ...payload, gameOverReason: 'unknown' })).toBe(false);
    expect(validateSavePayload({ ...payload, board: setCell(createEmptyBoard(), 0, 0) })).toBe(true);
  });

  it('clears the save on game over cleanup', async () => {
    await saveGame(makeState());
    await clearSave();
    expect(await loadSavedGame()).toBeNull();
  });
});
