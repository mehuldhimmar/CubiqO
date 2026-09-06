export const BOARD_SIZE = 8;

export const BOARD_CELL_COUNT = BOARD_SIZE * BOARD_SIZE;

export const BLOCKS_PER_SET = 3;

export const LINE_CLEAR_POINTS: Record<number, number> = {
  1: 100,
  2: 250,
  3: 450,
  4: 700,
};

export const COMBO_BONUS: Record<number, number> = {
  1: 0,
  2: 0.25,
  3: 0.5,
  4: 0.75,
  5: 1,
};

export const EMPTY_BOARD: (0 | 1)[] = Array<0 | 1>(BOARD_CELL_COUNT).fill(0);