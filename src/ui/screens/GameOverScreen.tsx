import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import type { GameState } from '../../engine';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';
import { useInterstitialAd } from '../../ads/useInterstitialAd';

interface GameOverScreenProps {
  game: GameState;
  onRetryLevel: () => void;
  onHome: () => void;
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      paddingBottom: spacing.xs,
    },
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      color: theme.danger,
      ...typography.screenTitle,
      textAlign: 'center',
    },
    subtitle: {
      color: theme.textSecondary,
      ...typography.body,
      textAlign: 'center',
      marginTop: spacing.xs,
    },
    newBest: {
      color: theme.accent,
      ...typography.valueSmall,
      marginTop: spacing.sm,
    },
    card: {
      backgroundColor: theme.surface,
      borderRadius: radius.lg,
      padding: spacing.xl,
      alignItems: 'center',
      gap: spacing.md,
      marginTop: spacing.lg,
      marginBottom: spacing.lg,
      minWidth: 220,
    },
    stat: {
      alignItems: 'center',
    },
    statLabel: {
      color: theme.textSecondary,
      ...typography.label,
    },
    statValue: {
      color: theme.textPrimary,
      ...typography.valueLarge,
      marginTop: spacing.xs,
    },
    statValueHighlight: {
      color: theme.danger,
    },
    divider: {
      width: '100%',
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.line,
    },
    actions: {
      width: '100%',
      gap: spacing.md,
    },
    button: {
      backgroundColor: theme.surface,
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      alignItems: 'center',
    },
    buttonPrimary: {
      backgroundColor: theme.accent,
    },
    buttonText: {
      color: theme.textPrimary,
      ...typography.button,
    },
    buttonTextPrimary: {
      color: theme.accentDark,
    },
  });

function ActionButton({
  label,
  onPress,
  primary = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View
      accessibilityRole="button"
      onTouchEnd={onPress}
      style={[styles.button, primary && styles.buttonPrimary]}
    >
      <Text style={[styles.buttonText, primary && styles.buttonTextPrimary]}>{label}</Text>
    </View>
  );
}

function Stat({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, highlight && styles.statValueHighlight]}>{value}</Text>
    </View>
  );
}

export function GameOverScreen({ game, onRetryLevel, onHome }: GameOverScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isOutOfMoves = game.gameOverReason === 'outOfMoves';
  const isNewBest = game.score > 0 && game.score === game.bestScore;

  const entrance = useRef(new Animated.Value(0)).current;
  const titleScale = useRef(new Animated.Value(0.8)).current;
  const titleGlow = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const intro = Animated.parallel([
      Animated.timing(entrance, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(titleScale, {
        toValue: 1,
        friction: 5,
        tension: 140,
        useNativeDriver: true,
      }),
    ]);
    intro.start();
    return () => intro.stop();
  }, [entrance, titleScale]);

  useEffect(() => {
    if (!isOutOfMoves) {
      return;
    }
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(titleGlow, {
          toValue: 0.78,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(titleGlow, {
          toValue: 1,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [isOutOfMoves, titleGlow]);

  useInterstitialAd(true);

  const contentStyle = {
    opacity: entrance,
    transform: [
      {
        translateY: entrance.interpolate({
          inputRange: [0, 1],
          outputRange: [24, 0],
        }),
      },
    ],
  };
  const titleAnimatedStyle = useMemo(
    () => ({
      transform: [{ scale: titleScale }],
      opacity: isOutOfMoves ? titleGlow : 1,
    }),
    [isOutOfMoves, titleGlow, titleScale],
  );

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, contentStyle]}>
        <Animated.Text style={[styles.title, titleAnimatedStyle]}>
          {isOutOfMoves ? 'OUT OF MOVES!' : 'Game Over'}
        </Animated.Text>
        {isOutOfMoves ? (
          <Text style={styles.subtitle}>No moves remaining on this level</Text>
        ) : null}
        {isNewBest ? <Text style={styles.newBest}>New Best Score!</Text> : null}

        <View style={styles.card}>
          <Stat label="MOVES USED" value={game.movesUsed} highlight={isOutOfMoves} />
          <Stat label="TOTAL AVAILABLE MOVES" value={game.movesAllowed} />
          <View style={styles.divider} />
          <Stat label="Final Score" value={game.score} />
          <Stat label="Best Score" value={game.bestScore} />
          <Stat label="Highest Combo" value={game.highestCombo} />
          <Stat label="Level Reached" value={game.level} />
          <Stat label="Lines Cleared" value={game.totalLinesCleared} />
        </View>

        <View style={styles.actions}>
          <ActionButton label="Retry Level" primary onPress={onRetryLevel} />
          <ActionButton label="Home" onPress={onHome} />
        </View>
      </Animated.View>
    </View>
  );
}
