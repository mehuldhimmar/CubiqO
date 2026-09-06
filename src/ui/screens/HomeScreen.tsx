import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

interface HomeScreenProps {
  bestScore: number;
  hasSavedGame: boolean;
  onPlay: () => void;
  onContinue: () => void;
  onSettings: () => void;
}

function MenuButton({
  label,
  onPress,
  primary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <View
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onTouchEnd={disabled ? undefined : onPress}
      style={[styles.button, primary && styles.buttonPrimary, disabled && styles.buttonDisabled]}
    >
      <Text style={[styles.buttonText, primary && styles.buttonTextPrimary]}>{label}</Text>
    </View>
  );
}

export function HomeScreen({ bestScore, hasSavedGame, onPlay, onContinue, onSettings }: HomeScreenProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>CubiqO</Text>
      <Text style={styles.subtitle}>Block Puzzle</Text>

      <View style={styles.bestCard}>
        <Text style={styles.bestLabel}>Best Score</Text>
        <Text style={styles.bestValue}>{bestScore}</Text>
      </View>

      <View style={styles.actions}>
        <MenuButton label="New Game" primary onPress={onPlay} />
        {hasSavedGame ? (
          <MenuButton label="Continue" onPress={onContinue} />
        ) : null}
        <MenuButton label="Settings" onPress={onSettings} />
      </View>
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
    color: colors.accent,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: 1,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 16,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  bestCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.xl,
    minWidth: 180,
  },
  bestLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  bestValue: {
    color: colors.textPrimary,
    fontSize: 34,
    fontWeight: '800',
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
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  buttonTextPrimary: {
    color: '#1A1400',
  },
});