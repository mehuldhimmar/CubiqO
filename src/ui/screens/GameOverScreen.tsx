import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { GameState } from '../../engine';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';
import { useInterstitialAd } from '../../ads/useInterstitialAd';

interface GameOverScreenProps {
  game: GameState;
  onPlayAgain: () => void;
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

function Stat({ label, value }: { label: string; value: number }) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

export function GameOverScreen({ game, onPlayAgain, onHome }: GameOverScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isNewBest = game.score > 0 && game.score === game.bestScore;

  useInterstitialAd(true);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Game Over</Text>
        {isNewBest ? <Text style={styles.newBest}>New Best Score!</Text> : null}

        <View style={styles.card}>
          <Stat label="Final Score" value={game.score} />
          <Stat label="Best Score" value={game.bestScore} />
          <Stat label="Highest Combo" value={game.highestCombo} />
          <Stat label="Level Reached" value={game.level} />
          <Stat label="Lines Cleared" value={game.totalLinesCleared} />
        </View>

        <View style={styles.actions}>
          <ActionButton label="Play Again" primary onPress={onPlayAgain} />
          <ActionButton label="Home" onPress={onHome} />
        </View>
      </View>
    </View>
  );
}