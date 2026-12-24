import { useCallback, useEffect, useRef, useState } from 'react';
import { applyMove, clampLevel, createLevelGenerator, startNewGame } from '../engine';
import type { BoardCell, GameState } from '../engine';
import {
  clearSave,
  loadBestScore,
  loadLevelProgress,
  loadSavedGame,
  saveBestScore,
  saveGame,
  saveLevelProgress,
} from '../storage/gameSave';
import { feedbackManager } from '../audio/feedback';

export interface LevelCompleteInfo {
  completedLevel: number;
  nextLevel: number;
  levelScore: number;
  score: number;
  bestScore: number;
  highestCombo: number;
  totalLinesCleared: number;
}

export interface PlaceOutcome {
  placed: boolean;
  levelCompleted: boolean;
  outOfMoves: boolean;
  newLevel: number;
  levelCompleteInfo?: LevelCompleteInfo;
}

export interface UseGameResult {
  game: GameState | null;
  bestScore: number;
  levelProgress: number;
  hasSavedGame: boolean;
  ready: boolean;
  selectedIndex: number | null;
  startNewGame: () => void;
  continueGame: () => Promise<void>;
  retryLevel: () => void;
  place: (blockIndex: number, origin: BoardCell) => PlaceOutcome;
  selectBlock: (blockIndex: number | null) => void;
  resetToHome: () => void;
}

function isResumable(state: GameState | null): boolean {
  return state !== null && state.status === 'active';
}

export function useGame(): UseGameResult {
  const [game, setGame] = useState<GameState | null>(null);
  const [bestScore, setBestScore] = useState(0);
  const [levelProgress, setLevelProgress] = useState(1);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [ready, setReady] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const gameRef = useRef<GameState | null>(game);
  const bestScoreRef = useRef<number>(bestScore);
  const levelProgressRef = useRef<number>(levelProgress);
  const savedExistsRef = useRef<boolean>(hasSavedGame);

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  useEffect(() => {
    levelProgressRef.current = levelProgress;
  }, [levelProgress]);

  useEffect(() => {
    savedExistsRef.current = hasSavedGame;
  }, [hasSavedGame]);

  const updateLevelProgress = useCallback((level: number) => {
    if (level <= levelProgressRef.current) {
      return;
    }
    levelProgressRef.current = level;
    setLevelProgress(level);
    saveLevelProgress(level).catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [storedBestScore, savedGame, storedLevelProgress] = await Promise.all([
        loadBestScore(),
        loadSavedGame(),
        loadLevelProgress(),
      ]);
      if (!mounted) {
        return;
      }
      setBestScore(storedBestScore);
      bestScoreRef.current = storedBestScore;
      const mergedProgress = Math.max(storedLevelProgress, savedGame?.level ?? 1);
      setLevelProgress(mergedProgress);
      levelProgressRef.current = mergedProgress;
      if (mergedProgress > storedLevelProgress) {
        saveLevelProgress(mergedProgress).catch(() => {});
      }
      setHasSavedGame(isResumable(savedGame));
      savedExistsRef.current = isResumable(savedGame);
      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const startNewGameGame = useCallback(() => {
    const startLevel = levelProgressRef.current;
    const fresh = startNewGame(
      bestScoreRef.current,
      createLevelGenerator(startLevel),
      startLevel,
    );
    setGame(fresh);
    gameRef.current = fresh;
    setSelectedIndex(null);
    setHasSavedGame(true);
    savedExistsRef.current = true;
    saveGame(fresh).catch(() => {});
  }, []);

  const continueGame = useCallback(async () => {
    const saved = await loadSavedGame();
    if (!saved) {
      return;
    }
    setGame(saved);
    gameRef.current = saved;
    setBestScore(saved.bestScore);
    bestScoreRef.current = saved.bestScore;
    updateLevelProgress(saved.level);
    setSelectedIndex(null);
  }, [updateLevelProgress]);

  const place = useCallback(
    (blockIndex: number, origin: BoardCell): PlaceOutcome => {
      const current = gameRef.current;
      if (!current) {
        return { placed: false, levelCompleted: false, outOfMoves: false, newLevel: 0 };
      }
      const result = applyMove(
        current,
        blockIndex,
        origin,
        createLevelGenerator(current.level),
      );
      if (!result.placed) {
        return {
          placed: false,
          levelCompleted: false,
          outOfMoves: result.outOfMoves,
          newLevel: current.level,
        };
      }

      setGame(result.state);
      gameRef.current = result.state;

      if (result.linesCleared > 0) {
        feedbackManager.lineClear();
      } else {
        feedbackManager.place();
      }
      if (result.levelCompleted) {
        feedbackManager.levelUp();
        updateLevelProgress(result.newLevel);
      }

      if (result.state.bestScore > bestScoreRef.current) {
        bestScoreRef.current = result.state.bestScore;
        setBestScore(result.state.bestScore);
        saveBestScore(result.state.bestScore).catch(() => {});
      }

      if (result.state.status === 'gameOver') {
        feedbackManager.gameOver();
        setHasSavedGame(false);
        savedExistsRef.current = false;
        clearSave().catch(() => {});
      } else {
        saveGame(result.state).catch(() => {});
      }

      const levelCompleteInfo: LevelCompleteInfo | undefined = result.levelCompleted
        ? {
            completedLevel: result.newLevel - 1,
            nextLevel: result.newLevel,
            levelScore: result.levelScore,
            score: result.state.score,
            bestScore: result.state.bestScore,
            highestCombo: result.state.highestCombo,
            totalLinesCleared: result.state.totalLinesCleared,
          }
        : undefined;

      return {
        placed: true,
        levelCompleted: result.levelCompleted,
        outOfMoves: result.outOfMoves,
        newLevel: result.newLevel,
        levelCompleteInfo,
      };
    },
    [updateLevelProgress],
  );

  const retryLevel = useCallback(() => {
    const failed = gameRef.current;
    const level = clampLevel(failed?.level ?? levelProgressRef.current);
    const fresh = startNewGame(
      bestScoreRef.current,
      createLevelGenerator(level),
      level,
      failed?.scoreAtLevelStart ?? 0,
    );
    setGame(fresh);
    gameRef.current = fresh;
    setSelectedIndex(null);
    setHasSavedGame(true);
    savedExistsRef.current = true;
    saveGame(fresh).catch(() => {});
  }, []);

  const selectBlock = useCallback((blockIndex: number | null) => {
    setSelectedIndex(blockIndex);
  }, []);

  const resetToHome = useCallback(() => {
    // Keep any active game restored in memory; only the current screen changes.
    setSelectedIndex(null);
  }, []);

  return {
    game,
    bestScore,
    levelProgress,
    hasSavedGame,
    ready,
    selectedIndex,
    startNewGame: startNewGameGame,
    continueGame,
    retryLevel,
    place,
    selectBlock,
    resetToHome,
  };
}