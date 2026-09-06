import { COMBO_BONUS, LINE_CLEAR_POINTS } from './constants';

export function placementScore(cellCount: number): number {
  return cellCount;
}

export function lineClearScore(linesCleared: number): number {
  if (linesCleared <= 0) {
    return 0;
  }
  const clamped = Math.min(linesCleared, 4);
  return LINE_CLEAR_POINTS[clamped] ?? 0;
}

export function comboBonus(combo: number): number {
  if (combo >= 5) {
    return COMBO_BONUS[5];
  }
  return COMBO_BONUS[combo] ?? 0;
}

export function totalMoveScore(
  cellCount: number,
  linesCleared: number,
  combo: number,
): number {
  const placement = placementScore(cellCount);
  const clearBonus = lineClearScore(linesCleared);
  const multiplier = 1 + comboBonus(combo);
  return Math.round((placement + clearBonus) * multiplier);
}

export function nextCombo(currentCombo: number, linesCleared: number): number {
  if (linesCleared > 0) {
    return currentCombo + 1;
  }
  return 0;
}