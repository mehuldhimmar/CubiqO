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
  level: number;
  linesClearedInLevel: number;
  totalLinesCleared: number;
  scoreAtLevelStart: number;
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
  levelScore: number;
  placed: boolean;
  levelCompleted: boolean;
  newLevel: number;
}

export interface SavedGamePayload {
  board: Board;
  score: number;
  combo: number;
  highestCombo: number;
  level?: number;
  linesClearedInLevel?: number;
  totalLinesCleared?: number;
  scoreAtLevelStart?: number;
  availableBlocks: ShapeDefinition[];
  status: GameStatus;
}

export type ThemePreference = 'dark' | 'light';

export interface AppSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  theme: ThemePreference;
}