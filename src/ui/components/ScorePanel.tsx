import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme';

interface ScorePanelProps {
  score: number;
  bestScore: number;
  combo: number;
  level: number;
  linesClearedInLevel: number;
  linesForLevel: number;
}

export function ScorePanel({
  score,
  bestScore,
  combo,
  level,
  linesClearedInLevel,
  linesForLevel,
}: ScorePanelProps) {
  const clampedLines = Math.min(Math.max(linesClearedInLevel, 0), linesForLevel);
  const progress = linesForLevel > 0 ? (clampedLines / linesForLevel) * 100 : 0;

  return (
    <View style={styles.panel}>
      <View style={styles.levelRow}>
        <View style={styles.stat}>
          <Text style={styles.label}>Level</Text>
          <Text style={styles.value}>{level}</Text>
        </View>

        <View style={styles.progressWrap}>
          <Text style={styles.progressLabel}>
            Lines {linesClearedInLevel}/{linesForLevel}
          </Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${progress}%` }]} />
          </View>
        </View>

        <View style={styles.stat}>
          <Text style={styles.label}>Combo</Text>
          <Text style={[styles.value, combo > 1 && styles.comboActive]}>{combo}</Text>
        </View>
      </View>

      <View style={styles.scoreRow}>
        <View style={styles.stat}>
          <Text style={styles.label}>Score</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.label}>Best</Text>
          <Text style={styles.scoreValue}>{bestScore}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingTop: spacing.md,
  },
  stat: {
    alignItems: 'center',
  },
  label: {
    color: colors.textSecondary,
    ...typography.microLabel,
  },
  value: {
    color: colors.textPrimary,
    ...typography.value,
    marginTop: spacing.xs,
  },
  scoreValue: {
    color: colors.textPrimary,
    ...typography.value,
    marginTop: spacing.xs,
  },
  comboActive: {
    color: colors.accent,
  },
  progressWrap: {
    flex: 1,
    marginHorizontal: spacing.lg,
    alignItems: 'center',
  },
  progressLabel: {
    color: colors.textSecondary,
    ...typography.microLabel,
    marginBottom: spacing.xs,
  },
  track: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
});