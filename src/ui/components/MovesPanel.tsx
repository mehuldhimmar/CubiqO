import { memo, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';

interface MovesPanelProps {
  movesAllowed: number;
  movesUsed: number;
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    panel: {
      backgroundColor: theme.surface,
      borderRadius: radius.md,
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.md,
      marginBottom: spacing.md,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    titleGroup: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: spacing.sm,
    },
    label: {
      color: theme.textSecondary,
      ...typography.microLabel,
    },
    counterRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 4,
    },
    counter: {
      ...typography.valueLarge,
      lineHeight: 34,
    },
    totalText: {
      color: theme.textSecondary,
      ...typography.label,
    },
    stats: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.lg,
    },
    stat: {
      alignItems: 'flex-end',
    },
    statLabel: {
      color: theme.textSecondary,
      ...typography.label,
    },
    statValue: {
      color: theme.textPrimary,
      ...typography.valueSmall,
      marginTop: 2,
    },
    lowText: {
      color: theme.danger,
    },
    warningBadge: {
      color: theme.danger,
      ...typography.label,
      marginLeft: spacing.sm,
    },
    track: {
      width: '100%',
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.surfaceAlt,
      overflow: 'hidden',
      marginTop: spacing.sm,
    },
    fill: {
      height: '100%',
      borderRadius: 5,
      overflow: 'hidden',
    },
    fillHighlight: {
      height: 3,
      backgroundColor: 'rgba(255,255,255,0.35)',
      borderRadius: 2,
      marginHorizontal: 4,
      marginTop: 2,
    },
  });

export const MovesPanel = memo(function MovesPanelImpl({
  movesAllowed,
  movesUsed,
}: MovesPanelProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const remaining = Math.max(0, movesAllowed - movesUsed);
  const ratio = movesAllowed > 0 ? remaining / movesAllowed : 0;
  const lowThreshold = Math.max(3, Math.ceil(movesAllowed * 0.2));
  const isLow = remaining <= lowThreshold;

  const progress = useRef(new Animated.Value(ratio * 100)).current;
  const counterScale = useRef(new Animated.Value(1)).current;
  const warning = useRef(new Animated.Value(1)).current;
  const mounted = useRef(false);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: ratio * 100,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress, ratio]);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    counterScale.setValue(0.78);
    Animated.sequence([
      Animated.timing(counterScale, {
        toValue: 1.12,
        duration: 110,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(counterScale, {
        toValue: 1,
        duration: 120,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [movesUsed, counterScale]);

  useEffect(() => {
    if (!isLow) {
      warning.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(warning, {
          toValue: 0.55,
          duration: 460,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(warning, {
          toValue: 1,
          duration: 460,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isLow, warning]);

  const fillWidth = progress.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });
  const animatedScale = Animated.multiply(counterScale, warning);
  const fillColor = isLow ? theme.danger : ratio > 0.5 ? theme.success : theme.accent;

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <Text style={styles.label}>MOVES</Text>
          <View style={styles.counterRow}>
            <Animated.Text
              style={[
                styles.counter,
                isLow && styles.lowText,
                { transform: [{ scale: animatedScale }] },
              ]}
            >
              {remaining}
            </Animated.Text>
            <Text style={styles.totalText}>/ {movesAllowed} total</Text>
            {isLow && remaining > 0 ? (
              <Animated.Text style={[styles.warningBadge, { opacity: warning }]}>
                LOW MOVES
              </Animated.Text>
            ) : null}
          </View>
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>USED</Text>
            <Text style={styles.statValue}>{movesUsed}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>REMAINING</Text>
            <Text style={[styles.statValue, isLow && styles.lowText]}>{remaining}</Text>
          </View>
        </View>
      </View>

      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            { width: fillWidth, backgroundColor: fillColor },
          ]}
        >
          <View style={styles.fillHighlight} />
        </Animated.View>
      </View>
    </View>
  );
});
