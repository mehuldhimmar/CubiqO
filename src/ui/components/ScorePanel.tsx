import { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, type Palette, spacing, typography } from '../theme';

interface ScorePanelProps {
  score: number;
  bestScore: number;
  combo: number;
  level: number;
  linesClearedInLevel: number;
  linesForLevel: number;
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    panel: {
      backgroundColor: theme.surface,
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
      borderTopColor: theme.line,
      paddingTop: spacing.md,
    },
    stat: {
      alignItems: 'center',
    },
    label: {
      color: theme.textSecondary,
      ...typography.microLabel,
    },
    value: {
      color: theme.textPrimary,
      ...typography.value,
      marginTop: spacing.xs,
    },
    scoreValue: {
      color: theme.textPrimary,
      ...typography.value,
      marginTop: spacing.xs,
    },
    comboActive: {
      color: theme.accent,
    },
    progressWrap: {
      flex: 1,
      marginHorizontal: spacing.lg,
      alignItems: 'center',
    },
    progressLabel: {
      color: theme.textSecondary,
      ...typography.microLabel,
      marginBottom: spacing.xs,
    },
    track: {
      width: '100%',
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.surfaceAlt,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      borderRadius: 3,
      backgroundColor: theme.accent,
    },
  });

export const ScorePanel = memo(function ScorePanelImpl({
  score,
  bestScore,
  combo,
  level,
  linesClearedInLevel,
  linesForLevel,
}: ScorePanelProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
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
});