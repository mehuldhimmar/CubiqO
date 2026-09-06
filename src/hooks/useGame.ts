import { useCallback, useEffect, useRef, useState } from 'react';
import { applyMove, startNewGame } from '../engine';
import type { BoardCell, GameState } from '../engine';
import {
  clearSave,
  loadBestScore,
  loadSavedGame,
  saveBestScore,
  saveGame,
} from '../storage/gameSave';
import { feedbackManager } from '../audio/feedback';

export interface UseGameResult {
  game: GameState | null;
  bestScore: number;
  hasSavedGame: boolean;
  ready: boolean;
  selectedIndex: number | null;
  startNewGame: () => void;
  continueGame: () => Promise<void>;
  place: (blockIndex: number, origin: BoardCell) => boolean;
  selectBlock: (blockIndex: number | null) => void;
  resetToHome: () => void;
}

function isResumable(state: GameState | null): boolean {
  return state !== null && state.status === 'active';
}

export function useGame(): UseGameResult {
  const [game, setGame] = useState<GameState | null>(null);
  const [bestScore, setBestScore] = useState(0);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [ready, setReady] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const gameRef = useRef<GameState | null>(game);
  const bestScoreRef = useRef<number>(bestScore);
  const savedExistsRef = useRef<boolean>(hasSavedGame);

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  useEffect(() => {
    savedExistsRef.current = hasSavedGame;
  }, [hasSavedGame]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [storedBestScore, savedGame] = await Promise.all([
        loadBestScore(),
        loadSavedGame(),
      ]);
      if (!mounted) {
        return;
      }
      setBestScore(storedBestScore);
      bestScoreRef.current = storedBestScore;
      setHasSavedGame(isResumable(savedGame));
      savedExistsRef.current = isResumable(savedGame);
      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const startNewGameGame = useCallback(() => {
    const fresh = startNewGame(bestScoreRef.current);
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
    setSelectedIndex(null);
  }, []);

  const place = useCallback((blockIndex: number, origin: BoardCell): boolean => {
    const current = gameRef.current;
    if (!current) {
      return false;
    }
    const result = applyMove(current, blockIndex, origin);
    if (!result.placed) {
      return false;
    }

    setGame(result.state);
    gameRef.current = result.state;

    if (result.linesCleared > 0) {
      feedbackManager.lineClear();
    } else {
      feedbackManager.place();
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

    return true;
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
    hasSavedGame,
    ready,
    selectedIndex,
    startNewGame: startNewGameGame,
    continueGame,
    place,
    selectBlock,
    resetToHome,
  };
}