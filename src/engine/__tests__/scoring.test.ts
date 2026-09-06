import {
  comboBonus,
  lineClearScore,
  nextCombo,
  placementScore,
  totalMoveScore,
} from '../scoring';

describe('scoring', () => {
  it('a 4-cell block earns 4 points', () => {
    expect(placementScore(4)).toBe(4);
  });

  it('line clear points follow the table', () => {
    expect(lineClearScore(1)).toBe(100);
    expect(lineClearScore(2)).toBe(250);
    expect(lineClearScore(3)).toBe(450);
    expect(lineClearScore(4)).toBe(700);
    expect(lineClearScore(0)).toBe(0);
  });

  it('caps line bonuses at 4 lines', () => {
    expect(lineClearScore(5)).toBe(700);
  });

  it('combo bonus matches the table', () => {
    expect(comboBonus(1)).toBe(0);
    expect(comboBonus(2)).toBe(0.25);
    expect(comboBonus(3)).toBe(0.5);
    expect(comboBonus(5)).toBe(1);
    expect(comboBonus(6)).toBe(1);
    expect(comboBonus(0)).toBe(0);
  });

  it('combo increases on a clearing placement', () => {
    expect(nextCombo(0, 1)).toBe(1);
    expect(nextCombo(1, 2)).toBe(2);
  });

  it('combo resets to zero when no line clears', () => {
    expect(nextCombo(3, 0)).toBe(0);
  });

  it('total score applies the combo multiplier', () => {
    const base = totalMoveScore(4, 1, 1);
    const boosted = totalMoveScore(4, 1, 2);
    expect(base).toBe(104);
    expect(boosted).toBe(130);
  });
});