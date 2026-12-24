import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { StyleSheet, Text } from 'react-native';
import { createEmptyBoard, linesRequiredForLevel, movesAllowedForLevel } from '../../engine';
import type { GameState } from '../../engine';
import { GameTopBar } from '../components/GameTopBar';
import { GameOverScreen } from '../screens/GameOverScreen';
import { getTheme } from '../theme';

jest.mock('../../ads/useInterstitialAd', () => ({
  useInterstitialAd: jest.fn(),
}));

type Renderer = ReactTestRenderer.ReactTestRenderer;

function flattenText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(flattenText).join('');
  }
  return '';
}

function texts(renderer: Renderer): string[] {
  return renderer.root.findAllByType(Text).map(node => flattenText(node.props.children));
}

function valueOf(renderer: Renderer, testID: string): string {
  return flattenText(renderer.root.findByProps({ testID }).props.children);
}

function colorOf(renderer: Renderer, testID: string): unknown {
  return StyleSheet.flatten(renderer.root.findByProps({ testID }).props.style).color;
}

function styleOf(renderer: Renderer, testID: string) {
  return StyleSheet.flatten(renderer.root.findByProps({ testID }).props.style);
}

function buttonByLabel(renderer: Renderer, label: string) {
  const container = renderer.root
    .findAll(node => node.props.accessibilityRole === 'button')
    .find(node =>
      node.findAllByType(Text).some(text => flattenText(text.props.children) === label),
    );
  if (!container) {
    throw new Error(`Button "${label}" not found`);
  }
  return container;
}

function makeGame(overrides: Partial<GameState> = {}): GameState {
  return {
    board: createEmptyBoard(),
    score: 120,
    bestScore: 300,
    combo: 0,
    highestCombo: 1,
    level: 1,
    linesClearedInLevel: 0,
    totalLinesCleared: 0,
    scoreAtLevelStart: 0,
    movesAllowed: movesAllowedForLevel(1),
    movesUsed: 0,
    availableBlocks: [
      { id: 'single-1', cells: [{ row: 0, column: 0 }], width: 1, height: 1 },
    ],
    status: 'active',
    ...overrides,
  };
}

describe('move-limited UI', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows level, moves, and completed/target lines with icons and labels in one row', () => {
    let renderer: Renderer | undefined;
    act(() => {
      renderer = ReactTestRenderer.create(
        <GameTopBar
          level={12}
          movesRemaining={movesAllowedForLevel(1)}
          linesClearedInLevel={0}
          targetLines={linesRequiredForLevel(1)}
        />,
      );
    });
    try {
      expect(valueOf(renderer!, 'top-bar-level')).toBe('12');
      expect(valueOf(renderer!, 'top-bar-moves')).toBe('20');
      expect(valueOf(renderer!, 'top-bar-lines')).toBe('0/4');
      expect(renderer!.root.findByProps({ testID: 'top-bar-level-icon' })).toBeTruthy();
      expect(renderer!.root.findByProps({ testID: 'top-bar-moves-icon' })).toBeTruthy();
      expect(renderer!.root.findByProps({ testID: 'top-bar-lines-icon' })).toBeTruthy();
      expect(renderer!.root.findAllByProps({ accessibilityRole: 'button' })).toHaveLength(0);
      expect(colorOf(renderer!, 'top-bar-moves')).toBe(getTheme('dark').blockPalette[0]);
      for (const stat of ['level', 'moves', 'lines']) {
        const slotStyle = styleOf(renderer!, `top-bar-${stat}-slot`);
        expect(slotStyle.flexGrow).toBe(1);
        expect(slotStyle.flexShrink).toBe(1);
        expect(slotStyle.flexBasis).toBe(0);
        expect(slotStyle.minWidth).toBe(0);
        const cardTestID = stat === 'moves' ? 'top-bar-moves-pill' : `top-bar-${stat}-card`;
        expect(styleOf(renderer!, cardTestID).justifyContent).toBe('center');
        expect(styleOf(renderer!, cardTestID).width).toBe('100%');
        expect(styleOf(renderer!, cardTestID).flexBasis).toBeUndefined();
        expect(styleOf(renderer!, cardTestID).backgroundColor).toContain('rgba(');
        expect(styleOf(renderer!, cardTestID).shadowOpacity).toBeUndefined();
        expect(styleOf(renderer!, cardTestID).elevation).toBeUndefined();
        expect(styleOf(renderer!, cardTestID).borderWidth).toBe(1);
        expect(styleOf(renderer!, cardTestID).borderRadius).toBeTruthy();
        expect(styleOf(renderer!, cardTestID).height).toBeGreaterThanOrEqual(52);
        expect(styleOf(renderer!, `top-bar-${stat}-text`).alignSelf).toBe('stretch');
        const chipStyle = styleOf(renderer!, `top-bar-${stat}-icon-chip`);
        expect(chipStyle.flexShrink).toBe(0);
        expect(chipStyle.width).toBeLessThanOrEqual(32);
        expect(chipStyle.height).toBeLessThanOrEqual(32);
        expect(chipStyle.backgroundColor).toBeUndefined();
        expect(chipStyle.borderWidth).toBe(1);
        expect(chipStyle.borderColor).toBeTruthy();
        expect(chipStyle.borderRadius).toBeTruthy();
        expect(renderer!.root.findByProps({ testID: `top-bar-${stat}-icon` }).props.size).toBeLessThanOrEqual(16);
        expect(styleOf(renderer!, `top-bar-${stat}-text`).alignItems ?? 'stretch').toBe('stretch');
        expect(renderer!.root.findAllByProps({ testID: `top-bar-${stat}-label` })).toHaveLength(0);
        const valueStyle = styleOf(renderer!, `top-bar-${stat}`);
        expect(valueStyle.textAlign).toBe('center');
        expect(valueStyle.fontSize).toBeLessThanOrEqual(19);
        expect(valueStyle.adjustsFontSizeToFit).toBe(true);
        expect(valueStyle.minimumFontScale).toBeLessThanOrEqual(0.5);
        expect(renderer!.root.findByProps({ testID: `top-bar-${stat}` }).props.numberOfLines).toBe(1);
      }
    } finally {
      act(() => renderer!.unmount());
    }
  });

  it('increases completed/target lines as lines are cleared', () => {
    let renderer: Renderer | undefined;
    act(() => {
      renderer = ReactTestRenderer.create(
        <GameTopBar
          level={1}
          movesRemaining={20}
          linesClearedInLevel={2}
          targetLines={5}
        />,
      );
    });
    try {
      expect(valueOf(renderer!, 'top-bar-lines')).toBe('2/5');
      expect(colorOf(renderer!, 'top-bar-lines')).toBe(getTheme('dark').success);
    } finally {
      act(() => renderer!.unmount());
    }
  });

  it('blinks available moves with danger color at 5 or fewer, including zero', () => {
    for (const remaining of [5, 0]) {
      let renderer: Renderer | undefined;
      act(() => {
        renderer = ReactTestRenderer.create(
          <GameTopBar
            level={1}
            movesRemaining={remaining}
            linesClearedInLevel={5}
            targetLines={5}
          />,
        );
      });
      try {
        expect(valueOf(renderer!, 'top-bar-moves')).toBe(String(remaining));
        expect(valueOf(renderer!, 'top-bar-lines')).toBe('5/5');
        expect(colorOf(renderer!, 'top-bar-moves')).toBe(getTheme('dark').danger);
        const initialOpacity = StyleSheet.flatten(
          renderer!.root.findByProps({ testID: 'top-bar-moves-pill' }).props.style,
        ).opacity as { __getValue(): number };
        const initialOpacityValue = initialOpacity.__getValue();
        act(() => {
          jest.advanceTimersByTime(440);
        });
        const dimmedOpacity = StyleSheet.flatten(
          renderer!.root.findByProps({ testID: 'top-bar-moves-pill' }).props.style,
        ).opacity as { __getValue(): number };
        expect(dimmedOpacity.__getValue()).toBeLessThan(initialOpacityValue);
      } finally {
        act(() => renderer!.unmount());
      }
    }
  });

  it('shows OUT OF MOVES, move stats, and handles Retry Level and Home', () => {
    const onRetryLevel = jest.fn();
    const onHome = jest.fn();
    const game = makeGame({
      movesUsed: 20,
      status: 'gameOver',
      gameOverReason: 'outOfMoves',
    });

    let renderer: Renderer | undefined;
    act(() => {
      renderer = ReactTestRenderer.create(
        <GameOverScreen
          game={game}
          onRetryLevel={onRetryLevel}
          onHome={onHome}
        />,
      );
    });

    try {
      const content = texts(renderer!);
      expect(content).toContain('OUT OF MOVES!');
      expect(content).toContain('MOVES USED');
      expect(content).toContain('TOTAL AVAILABLE MOVES');
      expect(content).toContain('20');
      expect(content).toContain('Retry Level');
      expect(content).toContain('Home');

      act(() => {
        const retryBtn = buttonByLabel(renderer!, 'Retry Level');
        (retryBtn.props.onPress ?? retryBtn.props.onTouchEnd)();
      });
      expect(onRetryLevel).toHaveBeenCalledTimes(1);
      expect(onHome).not.toHaveBeenCalled();

      act(() => {
        const homeBtn = buttonByLabel(renderer!, 'Home');
        (homeBtn.props.onPress ?? homeBtn.props.onTouchEnd)();
      });
      expect(onHome).toHaveBeenCalledTimes(1);
    } finally {
      act(() => renderer!.unmount());
    }
  });

  it('keeps the generic title when game over is caused by no valid placement', () => {
    let renderer: Renderer | undefined;
    act(() => {
      renderer = ReactTestRenderer.create(
        <GameOverScreen
          game={makeGame({ status: 'gameOver', gameOverReason: 'noValidPlacement' })}
          onRetryLevel={jest.fn()}
          onHome={jest.fn()}
        />,
      );
    });
    try {
      const content = texts(renderer!);
      expect(content).toContain('Game Over');
      expect(content).not.toContain('OUT OF MOVES!');
    } finally {
      act(() => renderer!.unmount());
    }
  });
});
