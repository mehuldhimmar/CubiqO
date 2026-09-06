export interface BoardCell {
  column: number;
  row: number;
}

export type Board = (0 | 1)[];

export interface ShapeDefinition {
  id: string;
  cells: BoardCell[];
  width: number;
  height: number;
}

export type PlacedBlock = {
  definition: ShapeDefinition;
  origin: BoardCell;
};

export type GameStatus = 'active' | 'gameOver';

export interface GameState {
  board: Board;
  score: number;
  bestScore: number;
  combo: number;
  highestCombo: number;
  availableBlocks: ShapeDefinition[];
  status: GameStatus;
}

export interface LineClearResult {
  board: Board;
  linesCleared: number;
  rowsCleared: number[];
  columnsCleared: number[];
}

export interface MoveResult {
  state: GameState;
  linesCleared: number;
  comboAfterMove: number;
  scoreGained: number;
  placed: boolean;
}

export interface SavedGamePayload {
  board: Board;
  score: number;
  combo: number;
  highestCombo: number;
  availableBlocks: ShapeDefinition[];
  status: GameStatus;
}

export interface AppSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}