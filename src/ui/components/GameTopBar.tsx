import { memo, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View, type TextStyle } from 'react-native';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';

interface GameTopBarProps {
  level: number;
  movesRemaining: number;
  linesClearedInLevel: number;
  targetLines: number;
}

const BLINK_MOVES_THRESHOLD = 5;

function withAlpha(color: string, alpha: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
    return color;
  }
  const red = parseInt(color.slice(1, 3), 16);
  const green = parseInt(color.slice(3, 5), 16);
  const blue = parseInt(color.slice(5, 7), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

const createStyles = (theme: Palette, compact: boolean) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      flexWrap: 'nowrap',
      alignItems: 'stretch',
      gap: compact ? 6 : spacing.sm,
      marginBottom: spacing.sm,
    },
    slot: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
    },
    card: {
      width: '100%',
      minWidth: 0,
      height: compact ? 52 : 58,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: compact ? 5 : 6,
      paddingVertical: compact ? 5 : 6,
      paddingHorizontal: compact ? 6 : spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
    },
    iconChip: {
      width: compact ? 28 : 32,
      height: compact ? 28 : 32,
      flexShrink: 0,
      borderRadius: radius.sm,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textGroup: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      alignSelf: 'stretch',
      justifyContent: 'center',
    },
    value: {
      ...typography.value,
      fontSize: compact ? 16 : 19,
      letterSpacing: 0,
      textAlign: 'center',
      adjustsFontSizeToFit: true,
      minimumFontScale: 0.35,
    } as TextStyle,
  });

function useValuePop(value: number) {
  const pop = useRef(new Animated.Value(1)).current;
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    pop.setValue(0.8);
    const animation = Animated.sequence([
      Animated.timing(pop, {
        toValue: 1.14,
        duration: 110,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      }),
      Animated.spring(pop, {
        toValue: 1,
        friction: 5,
        tension: 180,
        useNativeDriver: false,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [value, pop]);

  return pop;
}

export const GameTopBar = memo(function GameTopBarImpl({
  level,
  movesRemaining,
  linesClearedInLevel,
  targetLines,
}: GameTopBarProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const compact = width < 360;
  const styles = useMemo(() => createStyles(theme, compact), [theme, compact]);

  const remaining = Math.max(0, movesRemaining);
  const isLow = remaining <= BLINK_MOVES_THRESHOLD;
  const completedLines = Math.min(Math.max(linesClearedInLevel, 0), targetLines);
  const linesDone = completedLines >= targetLines && targetLines > 0;

  const levelColor = theme.accent;
  const movesColor = isLow ? theme.danger : theme.blockPalette[0];
  const linesColor = theme.success;

  const warning = useRef(new Animated.Value(1)).current;

  const levelPop = useValuePop(level);
  const movesPop = useValuePop(remaining);
  const linesPop = useValuePop(completedLines);

  useEffect(() => {
    if (!isLow) {
      warning.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(warning, {
          toValue: 0,
          duration: 420,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
        Animated.timing(warning, {
          toValue: 1,
          duration: 420,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isLow, warning]);

  const cardStyles = useMemo(
    () => ({
      level: {
        backgroundColor: withAlpha(levelColor, 0.08),
        borderColor: withAlpha(levelColor, 0.5),
      },
      levelIcon: { borderColor: withAlpha(levelColor, 0.5) },
      moves: {
        backgroundColor: withAlpha(movesColor, isLow ? 0.14 : 0.08),
        borderColor: withAlpha(movesColor, isLow ? 0.85 : 0.5),
      },
      movesIcon: { borderColor: withAlpha(movesColor, isLow ? 0.85 : 0.5) },
      lines: {
        backgroundColor: withAlpha(linesColor, linesDone ? 0.14 : 0.08),
        borderColor: withAlpha(linesColor, linesDone ? 0.85 : 0.5),
      },
      linesIcon: { borderColor: withAlpha(linesColor, 0.5) },
    }),
    [levelColor, movesColor, linesColor, isLow, linesDone],
  );

  const warningOpacity = useMemo(
    () =>
      warning.interpolate({
        inputRange: [0, 1],
        outputRange: [0.5, 1],
        extrapolate: 'clamp',
      }),
    [warning],
  );
  const warningScale = useMemo(
    () =>
      warning.interpolate({
        inputRange: [0, 1],
        outputRange: [0.96, 1],
        extrapolate: 'clamp',
      }),
    [warning],
  );
  const movesCardStyle = useMemo(
    () => ({ opacity: warningOpacity, transform: [{ scale: warningScale }] }),
    [warningOpacity, warningScale],
  );
  const popStyle = (pop: Animated.Value) => ({ transform: [{ scale: pop }] });
  const levelPopStyle = useMemo(() => popStyle(levelPop), [levelPop]);
  const movesPopStyle = useMemo(() => popStyle(movesPop), [movesPop]);
  const linesPopStyle = useMemo(() => popStyle(linesPop), [linesPop]);

  const iconSize = compact ? 14 : 16;

  return (
    <View style={styles.row}>
      <View testID="top-bar-level-slot" style={styles.slot}>
        <View testID="top-bar-level-card" style={[styles.card, cardStyles.level]}>
          <Animated.View
            testID="top-bar-level-icon-chip"
            style={[styles.iconChip, cardStyles.levelIcon, levelPopStyle]}
          >
            <MaterialIcon
              testID="top-bar-level-icon"
              name="trophy"
              size={iconSize}
              color={levelColor}
            />
          </Animated.View>
          <View testID="top-bar-level-text" style={styles.textGroup}>
            <Animated.Text
              testID="top-bar-level"
              numberOfLines={1}
              style={[
                styles.value,
                { color: levelColor },
                levelPopStyle,
              ]}
            >
              {level}
            </Animated.Text>
          </View>
        </View>
      </View>

      <View testID="top-bar-moves-slot" style={styles.slot}>
        <Animated.View
          testID="top-bar-moves-pill"
          style={[styles.card, cardStyles.moves, movesCardStyle]}
        >
          <Animated.View
            testID="top-bar-moves-icon-chip"
            style={[styles.iconChip, cardStyles.movesIcon, movesPopStyle]}
          >
            <MaterialIcon
              testID="top-bar-moves-icon"
              name="arrow-left-right"
              size={iconSize}
              color={movesColor}
            />
          </Animated.View>
          <View testID="top-bar-moves-text" style={styles.textGroup}>
            <Animated.Text
              testID="top-bar-moves"
              numberOfLines={1}
              style={[
                styles.value,
                { color: movesColor },
                movesPopStyle,
              ]}
            >
              {remaining}
            </Animated.Text>
          </View>
        </Animated.View>
      </View>

      <View testID="top-bar-lines-slot" style={styles.slot}>
        <View testID="top-bar-lines-card" style={[styles.card, cardStyles.lines]}>
          <Animated.View
            testID="top-bar-lines-icon-chip"
            style={[styles.iconChip, cardStyles.linesIcon, linesPopStyle]}
          >
            <MaterialIcon
              testID="top-bar-lines-icon"
              name="view-grid"
              size={iconSize}
              color={linesColor}
            />
          </Animated.View>
          <View testID="top-bar-lines-text" style={styles.textGroup}>
            <Animated.Text
              testID="top-bar-lines"
              numberOfLines={1}
              style={[
                styles.value,
                { color: linesColor },
                linesPopStyle,
              ]}
            >
              {completedLines}/{targetLines}
            </Animated.Text>
          </View>
        </View>
      </View>
    </View>
  );
});
