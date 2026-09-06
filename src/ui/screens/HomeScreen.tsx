import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { BlockLogo } from '../components/BlockLogo';
import { colors, radius, spacing, typography } from '../theme';

const MAX_LEVEL = 1000;

interface HomeScreenProps {
  bestScore: number;
  level: number;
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

function StatCard({
  valueColor,
  label,
  value,
}: {
  valueColor: string;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.card}>
      <Text style={[styles.cardValue, { color: valueColor }]}>{value}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
  );
}

export function HomeScreen({ bestScore, level, hasSavedGame, onPlay, onContinue, onSettings }: HomeScreenProps) {
  const logoAnim = useRef(new Animated.Value(0)).current;
  const bodyAnim = useRef(new Animated.Value(0)).current;
  const actionsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(140, [
      Animated.spring(logoAnim, {
        toValue: 1,
        friction: 6,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.timing(bodyAnim, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(actionsAnim, { toValue: 1, duration: 380, useNativeDriver: true }),
    ]).start();
  }, [logoAnim, bodyAnim, actionsAnim]);

  const logoStyle = {
    opacity: logoAnim,
    transform: [
      { translateY: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) },
      { scale: logoAnim },
    ],
  };
  const bodyStyle = {
    opacity: bodyAnim,
    transform: [{ translateY: bodyAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
  };
  const actionsStyle = {
    opacity: actionsAnim,
    transform: [{ translateY: actionsAnim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
  };

  const levelsCompleted = Math.max(level - 1, 0);
  const levelPercent = Math.min((level / MAX_LEVEL) * 100, 100);
  const progressWidthStyle = { width: `${levelPercent}%` };

  return (
    <View style={styles.container}>
      <View style={styles.glowTop} pointerEvents="none" />
      <View style={styles.glowBottom} pointerEvents="none" />

      <View style={styles.inner}>
        <Animated.View style={logoStyle}>
          <BlockLogo blockSize={42} gap={8} />
        </Animated.View>
        <Text style={styles.subtitle}>BLOCK PUZZLE</Text>
        <View style={styles.pill}>
          <Text style={styles.pillText}>1000 LEVELS</Text>
        </View>

        <Animated.View style={[styles.statsRow, bodyStyle]}>
          <StatCard valueColor={colors.accent} label="Highest Score" value={String(bestScore)} />
          <StatCard valueColor={colors.success} label="Levels Completed" value={String(levelsCompleted)} />
        </Animated.View>

        <Animated.View style={[styles.levelCard, bodyStyle]}>
          <View style={styles.levelHeader}>
            <Text style={styles.levelLabel}>Current Level</Text>
            <Text style={styles.levelValue}>
              {level} <Text style={styles.levelOf}>/ {MAX_LEVEL}</Text>
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, progressWidthStyle]} />
          </View>
        </Animated.View>

        <Animated.View style={[styles.actions, actionsStyle]}>
          <MenuButton label={`Play Level ${level}`} primary onPress={onPlay} />
          {hasSavedGame ? <MenuButton label="Continue" onPress={onContinue} /> : null}
          <MenuButton label="Settings" onPress={onSettings} />
        </Animated.View>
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
    overflow: 'hidden',
  },
  inner: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
  },
  glowTop: {
    position: 'absolute',
    top: -140,
    left: -100,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: colors.accent,
    opacity: 0.1,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -140,
    right: -100,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: colors.success,
    opacity: 0.09,
  },
  subtitle: {
    marginTop: spacing.xl,
    color: colors.textSecondary,
    ...typography.subtitle,
  },
  pill: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.surfaceAlt,
    backgroundColor: colors.surface,
  },
  pillText: {
    color: colors.accent,
    ...typography.badge,
    letterSpacing: 1.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  card: {
    flex: 1,
    minHeight: 112,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surfaceAlt,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardValue: {
    color: colors.textPrimary,
    ...typography.valueLarge,
  },
  cardLabel: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    ...typography.label,
    textAlign: 'center',
  },
  levelCard: {
    width: '100%',
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surfaceAlt,
    padding: spacing.md,
  },
  levelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  levelLabel: {
    color: colors.textSecondary,
    ...typography.microLabel,
  },
  levelValue: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '800',
  },
  levelOf: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  actions: {
    width: '100%',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  button: {
    height: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.surfaceAlt,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: colors.textPrimary,
    ...typography.button,
  },
  buttonTextPrimary: {
    color: '#1A1400',
  },
});