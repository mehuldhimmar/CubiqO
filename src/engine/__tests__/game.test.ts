import { applyMove, checkGameOver, hasAnyValidMove, startNewGame } from '../game';
import { createEmptyBoard, setCell } from '../board';
import { BOARD_SIZE } from '../constants';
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

function stateWith(blocks: ShapeDefinition[], board?: Board): GameState {
  return {
    board: board ?? createEmptyBoard(),
    score: 0,
    bestScore: 0,
    combo: 0,
    highestCombo: 0,
    availableBlocks: blocks,
    status: 'active',
  };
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
});