import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';

interface ScorePanelProps {
  score: number;
  bestScore: number;
  combo: number;
}

export function ScorePanel({ score, bestScore, combo }: ScorePanelProps) {
  return (
    <View style={styles.row}>
      <View style={styles.stat}>
        <Text style={styles.label}>Score</Text>
        <Text style={styles.value}>{score}</Text>
      </View>
      <View style={styles.stat}>
        <Text style={styles.label}>Best</Text>
        <Text style={styles.value}>{bestScore}</Text>
      </View>
      <View style={styles.stat}>
        <Text style={styles.label}>Combo</Text>
        <Text style={[styles.value, combo > 1 && styles.comboActive]}>{combo}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
  },
  stat: {
    alignItems: 'center',
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  value: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  comboActive: {
    color: colors.accent,
  },
});