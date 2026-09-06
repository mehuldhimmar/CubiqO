import { StyleSheet, Text, View } from 'react-native';
import type { GameState } from '../../engine';
import { colors, radius, spacing, typography } from '../theme';

interface GameOverScreenProps {
  game: GameState;
  onPlayAgain: () => void;
  onHome: () => void;
}

function ActionButton({
  label,
  onPress,
  primary = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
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

export function GameOverScreen({ game, onPlayAgain, onHome }: GameOverScreenProps) {
  const isNewBest = game.score > 0 && game.score === game.bestScore;

  return (
    <View style={styles.container}>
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
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  title: {
    color: colors.danger,
    ...typography.screenTitle,
  },
  newBest: {
    color: colors.accent,
    ...typography.valueSmall,
    marginTop: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
    minWidth: 220,
  },
  stat: {
    alignItems: 'center',
  },
  statLabel: {
    color: colors.textSecondary,
    ...typography.label,
  },
  statValue: {
    color: colors.textPrimary,
    ...typography.valueLarge,
    marginTop: spacing.xs,
  },
  actions: {
    width: '100%',
    gap: spacing.md,
  },
  button: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: colors.accent,
  },
  buttonText: {
    color: colors.textPrimary,
    ...typography.button,
  },
  buttonTextPrimary: {
    color: '#1A1400',
  },
});