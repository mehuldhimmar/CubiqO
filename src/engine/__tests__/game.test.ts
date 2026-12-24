import { applyMove, checkGameOver, hasAnyValidMove, startNewGame } from '../game';
import { createEmptyBoard, setCell } from '../board';
import { BOARD_SIZE } from '../constants';
import { linesRequiredForLevel, MAX_LEVEL, movesAllowedForLevel } from '../levels';
import type { Board, GameState, ShapeDefinition } from '../types';

const single: ShapeDefinition = {
  id: 'single-1',
  cells: [{ row: 0, column: 0 }],
  width: 1,
  height: 1,
};

const hline2: ShapeDefinition = {
  id: 'hline-2',
  cells: [
    { row: 0, column: 0 },
    { row: 0, column: 1 },
  ],
  width: 2,
  height: 1,
};

const bigSquare: ShapeDefinition = {
  id: 'square-2',
  cells: [
    { row: 0, column: 0 },
    { row: 0, column: 1 },
    { row: 1, column: 0 },
    { row: 1, column: 1 },
  ],
  width: 2,
  height: 2,
};

function stateWith(
  blocks: ShapeDefinition[],
  board?: Board,
  overrides: Partial<
    Pick<
      GameState,
      | 'score'
      | 'bestScore'
      | 'level'
      | 'linesClearedInLevel'
      | 'totalLinesCleared'
      | 'scoreAtLevelStart'
      | 'movesAllowed'
      | 'movesUsed'
      | 'status'
      | 'gameOverReason'
    >
  > = {},
): GameState {
  return {
    board: board ?? createEmptyBoard(),
    score: 0,
    bestScore: 0,
    combo: 0,
    highestCombo: 0,
    level: 1,
    linesClearedInLevel: 0,
    totalLinesCleared: 0,
    scoreAtLevelStart: 0,
    movesAllowed: movesAllowedForLevel(1),
    movesUsed: 0,
    availableBlocks: blocks,
    status: 'active',
    ...overrides,
  };
}

const vline2: ShapeDefinition = {
  id: 'vline-2',
  cells: [
    { row: 0, column: 0 },
    { row: 1, column: 0 },
  ],
  width: 1,
  height: 2,
};

function boardWithSingleGap(gapColumn: number, row: number): Board {
  let board = createEmptyBoard();
  for (let column = 0; column < BOARD_SIZE; column += 1) {
    if (column !== gapColumn) {
      board = setCell(board, row, column);
    }
  }
  return board;
}


describe('game orchestration', () => {
  it('starts a new game with an empty board, zero score and 3 blocks', () => {
    const game = startNewGame(0, () => [single, hline2, bigSquare]);
    expect(game.board).toHaveLength(64);
    expect(game.board.every(cell => cell === 0)).toBe(true);
    expect(game.score).toBe(0);
    expect(game.combo).toBe(0);
    expect(game.availableBlocks).toHaveLength(3);
    expect(game.status).toBe('active');
    expect(game.level).toBe(1);
    expect(game.linesClearedInLevel).toBe(0);
    expect(game.totalLinesCleared).toBe(0);
  });

  it('starts a new game at the requested level', () => {
    const game = startNewGame(0, () => [single], 42);
    expect(game.level).toBe(42);
    expect(game.linesClearedInLevel).toBe(0);
    expect(game.totalLinesCleared).toBe(0);
  });

  it('clamps an out-of-range starting level', () => {
    expect(startNewGame(0, () => [single], 2000).level).toBe(MAX_LEVEL);
    expect(startNewGame(0, () => [single], 0).level).toBe(1);
  });

  it('an invalid move returns the unchanged state', () => {
    const game = stateWith([bigSquare]);
    const result = applyMove(game, 0, { row: 7, column: 7 });
    expect(result.placed).toBe(false);
    expect(result.state).toBe(game);
    expect(result.state.board).toEqual(game.board);
  });

  it('a valid move occupies the board and removes the block', () => {
    const game = stateWith([single, hline2, bigSquare]);
    const result = applyMove(game, 0, { row: 0, column: 0 });
    expect(result.placed).toBe(true);
    expect(result.state.board.at(0)).toBe(1);
    expect(result.state.availableBlocks).toHaveLength(2);
    expect(result.state.score).toBe(1);
  });

  it('generates a new set only after all 3 blocks are placed', () => {
    let game = stateWith([single, single, single]);
    expect(game.availableBlocks).toHaveLength(3);

    game = applyMove(game, 0, { row: 0, column: 0 }).state;
    expect(game.availableBlocks).toHaveLength(2);

    game = applyMove(game, 0, { row: 0, column: 1 }).state;
    expect(game.availableBlocks).toHaveLength(1);

    game = applyMove(game, 0, { row: 0, column: 2 }).state;
    expect(game.availableBlocks).toHaveLength(3);
  });

  it('combo increases on consecutive line clears and resets otherwise', () => {
    let board = createEmptyBoard();
    for (let column = 0; column < BOARD_SIZE - 1; column += 1) {
      board = setCell(board, 0, column);
    }

    let game = stateWith([single, single, single], board);
    game = applyMove(game, 0, { row: 0, column: 7 }).state;
    expect(game.combo).toBe(1);
    expect(game.score).toBe(101);
    expect(game.highestCombo).toBe(1);

    let board2 = createEmptyBoard();
    for (let column = 0; column < BOARD_SIZE - 1; column += 1) {
      board2 = setCell(board2, 1, column);
    }
    game = { ...game, availableBlocks: [single, single, single], status: 'active' };
    game.board = board2;
    game = applyMove(game, 0, { row: 1, column: 7 }).state;
    expect(game.combo).toBe(2);
  });

  it('detects game over only when no block has a valid placement', () => {
    const fullBoard = Array<0 | 1>(64).fill(1);

    const gameNoMoves = stateWith([single], fullBoard);
    expect(hasAnyValidMove(gameNoMoves)).toBe(false);
    expect(checkGameOver(gameNoMoves).status).toBe('gameOver');

    const boardWithGap = fullBoard.slice() as Board;
    boardWithGap[0] = 0;
    const gameWithMoves = stateWith([single], boardWithGap);
    expect(hasAnyValidMove(gameWithMoves)).toBe(true);
    expect(checkGameOver(gameWithMoves).status).toBe('active');
  });

  it('game over is reached after a move that leaves no placement', () => {
    const board = Array<0 | 1>(64).fill(1);
    const holes: Array<[number, number]> = [
      [4, 4],
      [4, 5],
      [5, 4],
      [5, 5],
      [4, 0],
      [5, 0],
      [0, 4],
      [0, 5],
      [1, 1],
      [2, 2],
      [3, 3],
      [6, 6],
      [7, 7],
    ];
    for (const [row, column] of holes) {
      board[row * BOARD_SIZE + column] = 0;
    }

    const hline5: ShapeDefinition = {
      id: 'hline-5',
      cells: Array.from({ length: 5 }, (_, column) => ({ row: 0, column })),
      width: 5,
      height: 1,
    };

    const game = stateWith([bigSquare, hline5], board);
    const result = applyMove(game, 0, { row: 4, column: 4 });
    expect(result.placed).toBe(true);
    expect(result.linesCleared).toBe(0);
    expect(result.state.status).toBe('gameOver');
  });

  it('accumulates lines cleared into the current level counter', () => {
    let game = stateWith([single], boardWithSingleGap(7, 0));

    game = applyMove(game, 0, { row: 0, column: 7 }).state;
    expect(game.linesClearedInLevel).toBe(1);
    expect(game.totalLinesCleared).toBe(1);
    expect(game.level).toBe(1);
  });

  it('advances to the next level once the line target is met', () => {
    const game = stateWith(
      [single],
      boardWithSingleGap(7, 1),
      {
        linesClearedInLevel: linesRequiredForLevel(1) - 1,
        totalLinesCleared: linesRequiredForLevel(1) - 1,
      },
    );

    const result = applyMove(game, 0, { row: 1, column: 7 });
    expect(result.placed).toBe(true);
    expect(result.linesCleared).toBe(1);
    expect(result.levelCompleted).toBe(true);
    expect(result.newLevel).toBe(2);
    expect(result.state.level).toBe(2);
    expect(result.state.linesClearedInLevel).toBe(0);
    expect(result.state.totalLinesCleared).toBe(linesRequiredForLevel(1));
  });

  it('starts a completed level on a fresh board with a new tray', () => {
    const game = stateWith([single], boardWithSingleGap(7, 0), {
      linesClearedInLevel: linesRequiredForLevel(1) - 1,
    });

    const result = applyMove(game, 0, { row: 0, column: 7 }, () => [
      bigSquare,
      bigSquare,
      bigSquare,
    ]);
    expect(result.levelCompleted).toBe(true);
    expect(result.state.level).toBe(2);
    expect(result.state.board.every(cell => cell === 0)).toBe(true);
    expect(result.state.availableBlocks).toHaveLength(3);
    expect(result.state.availableBlocks.every(block => block.id === 'square-2')).toBe(true);
    expect(result.state.combo).toBe(0);
    expect(result.state.scoreAtLevelStart).toBe(result.state.score);
  });

  it('carries surplus cleared lines into the next level', () => {
    let board = createEmptyBoard();
    for (let column = 1; column < BOARD_SIZE; column += 1) {
      board = setCell(board, 0, column);
      board = setCell(board, 1, column);
    }
    const game = stateWith(
      [vline2],
      board,
      { linesClearedInLevel: linesRequiredForLevel(1) - 1 },
    );

    const result = applyMove(game, 0, { row: 0, column: 0 });
    expect(result.linesCleared).toBe(2);
    expect(result.levelCompleted).toBe(true);
    expect(result.newLevel).toBe(2);
    expect(result.state.linesClearedInLevel).toBe(1);
    expect(result.state.board.every(cell => cell === 0)).toBe(true);
  });

  it('does not advance beyond the maximum level', () => {
    const maxTarget = linesRequiredForLevel(MAX_LEVEL);
    const game = stateWith(
      [single],
      boardWithSingleGap(7, 0),
      { level: MAX_LEVEL, linesClearedInLevel: maxTarget - 1 },
    );

    const result = applyMove(game, 0, { row: 0, column: 7 });
    expect(result.levelCompleted).toBe(false);
    expect(result.newLevel).toBe(MAX_LEVEL);
    expect(result.state.level).toBe(MAX_LEVEL);
    expect(result.state.linesClearedInLevel).toBe(maxTarget);
  });

  it('reports the score earned within the completed level', () => {
    const earnedBefore = 150;
    const game = stateWith(
      [single],
      boardWithSingleGap(7, 1),
      {
        score: earnedBefore,
        bestScore: earnedBefore,
        linesClearedInLevel: linesRequiredForLevel(1) - 1,
        totalLinesCleared: linesRequiredForLevel(1) - 1,
        scoreAtLevelStart: earnedBefore - 90,
      },
    );

    const result = applyMove(game, 0, { row: 1, column: 7 });
    expect(result.levelCompleted).toBe(true);
    expect(result.levelScore).toBe(90 + result.scoreGained);
    expect(result.state.scoreAtLevelStart).toBe(result.state.score);
  });

  describe('move-limited gameplay', () => {
    it('initializes the move budget from the level configuration', () => {
      expect(startNewGame(0, () => [single], 1).movesAllowed).toBe(20);
      expect(startNewGame(0, () => [single], 1).movesUsed).toBe(0);
      expect(startNewGame(0, () => [single], 25).movesAllowed).toBe(
        movesAllowedForLevel(25),
      );
    });

    it('consumes exactly one move per valid placement and none for invalid placements', () => {
      let game = stateWith([bigSquare, single], undefined, { movesAllowed: 5 });
      const invalid = applyMove(game, 0, { row: 7, column: 7 });
      expect(invalid.placed).toBe(false);
      expect(invalid.state.movesUsed).toBe(0);
      expect(invalid.movesRemaining).toBe(5);

      const first = applyMove(game, 0, { row: 0, column: 0 });
      expect(first.placed).toBe(true);
      expect(first.state.movesUsed).toBe(1);
      expect(first.movesUsed).toBe(1);
      expect(first.movesRemaining).toBe(4);
      expect(first.state.status).toBe('active');
      game = first.state;

      const second = applyMove(game, 0, { row: 0, column: 0 });
      expect(second.placed).toBe(false);
      expect(second.state.movesUsed).toBe(1);
      expect(second.state).toBe(game);
    });

    it('triggers out-of-moves game over only when the final move does not complete the level', () => {
      const game = stateWith([single, single], undefined, {
        movesAllowed: 2,
        movesUsed: 1,
      });
      const result = applyMove(game, 0, { row: 0, column: 0 });
      expect(result.placed).toBe(true);
      expect(result.levelCompleted).toBe(false);
      expect(result.outOfMoves).toBe(true);
      expect(result.state.status).toBe('gameOver');
      expect(result.state.gameOverReason).toBe('outOfMoves');
      expect(result.state.movesUsed).toBe(2);
      expect(result.state.movesAllowed).toBe(2);

      const afterGameOver = applyMove(result.state, 0, { row: 1, column: 1 });
      expect(afterGameOver.placed).toBe(false);
      expect(afterGameOver.state).toBe(result.state);
      expect(afterGameOver.state.movesUsed).toBe(2);
    });

    it('gives level completion priority when the final valid move completes the level', () => {
      const game = stateWith(
        [single],
        boardWithSingleGap(7, 0),
        {
          linesClearedInLevel: linesRequiredForLevel(1) - 1,
          movesAllowed: 1,
          movesUsed: 0,
        },
      );

      const result = applyMove(game, 0, { row: 0, column: 7 });
      expect(result.placed).toBe(true);
      expect(result.levelCompleted).toBe(true);
      expect(result.outOfMoves).toBe(false);
      expect(result.state.status).toBe('active');
      expect(result.state.gameOverReason).toBeUndefined();
      expect(result.state.level).toBe(2);
      expect(result.state.movesUsed).toBe(0);
      expect(result.state.movesAllowed).toBe(movesAllowedForLevel(2));
    });

    it('reports the game over reason for both exhaustion and no valid placement', () => {
      const noMovesLeft = stateWith([single], undefined, {
        movesAllowed: 3,
        movesUsed: 3,
      });
      expect(checkGameOver(noMovesLeft).status).toBe('gameOver');
      expect(checkGameOver(noMovesLeft).gameOverReason).toBe('outOfMoves');

      const blocked = stateWith([single], Array<0 | 1>(64).fill(1), {
        movesAllowed: 5,
        movesUsed: 0,
      });
      expect(checkGameOver(blocked).status).toBe('gameOver');
      expect(checkGameOver(blocked).gameOverReason).toBe('noValidPlacement');
    });

    it('retry resets the board, moves and level state while preserving prior score', () => {
      const failed = stateWith([single], Array<0 | 1>(64).fill(1), {
        level: 3,
        score: 220,
        scoreAtLevelStart: 150,
        bestScore: 300,
        movesAllowed: movesAllowedForLevel(3),
        movesUsed: movesAllowedForLevel(3),
        status: 'gameOver',
        gameOverReason: 'outOfMoves',
      });

      const retry = startNewGame(
        failed.bestScore,
        () => [single, hline2, bigSquare],
        failed.level,
        failed.scoreAtLevelStart,
      );
      expect(retry.board.every(cell => cell === 0)).toBe(true);
      expect(retry.movesUsed).toBe(0);
      expect(retry.movesAllowed).toBe(movesAllowedForLevel(3));
      expect(retry.level).toBe(3);
      expect(retry.score).toBe(150);
      expect(retry.scoreAtLevelStart).toBe(150);
      expect(retry.bestScore).toBe(300);
      expect(retry.status).toBe('active');
      expect(retry.gameOverReason).toBeUndefined();
      expect(retry.availableBlocks).toHaveLength(3);
    });
  });
});