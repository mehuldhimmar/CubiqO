import { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { BlockLogo } from '../components/BlockLogo';
import { useTheme, type Palette } from '../theme';
import { BannerAdSlot } from '../../ads/BannerAdSlot';

const MAX_LEVEL = 1000;

interface HomeScreenProps {
  bestScore: number;
  level: number;
  hasSavedGame: boolean;
  onPlay: () => void;
  onContinue: () => void;
  onSettings: () => void;
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      paddingHorizontal: 24,
      paddingTop: 12,
      paddingBottom: 8,
      overflow: 'hidden',
    },
    content: {
      flex: 1,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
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
      backgroundColor: theme.accent,
      opacity: 0.1,
    },
    glowBottom: {
      position: 'absolute',
      bottom: -140,
      right: -100,
      width: 280,
      height: 280,
      borderRadius: 140,
      backgroundColor: theme.success,
      opacity: 0.09,
    },
    subtitle: {
      marginTop: 24,
      color: theme.textSecondary,
      fontSize: 14,
      fontWeight: '700',
      letterSpacing: 5,
      textTransform: 'uppercase',
    },
    pill: {
      marginTop: 8,
      paddingHorizontal: 16,
      paddingVertical: 7,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.surfaceAlt,
      backgroundColor: theme.surface,
    },
    pillText: {
      color: theme.accent,
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 1.5,
    },
    statsRow: {
      flexDirection: 'row',
      gap: 16,
      marginTop: 24,
    },
    card: {
      flex: 1,
      minHeight: 112,
      backgroundColor: theme.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.surfaceAlt,
      paddingVertical: 24,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardValue: {
      color: theme.textPrimary,
      fontSize: 30,
      fontWeight: '800',
    },
    cardLabel: {
      marginTop: 4,
      color: theme.textSecondary,
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1.2,
      textAlign: 'center',
    },
    levelCard: {
      width: '100%',
      marginTop: 16,
      backgroundColor: theme.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.surfaceAlt,
      padding: 16,
    },
    levelHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    levelLabel: {
      color: theme.textSecondary,
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    levelValue: {
      color: theme.textPrimary,
      fontSize: 15,
      fontWeight: '800',
    },
    levelOf: {
      color: theme.textSecondary,
      fontWeight: '600',
    },
    progressTrack: {
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.surfaceAlt,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 4,
      backgroundColor: theme.success,
    },
    actions: {
      width: '100%',
      gap: 16,
      marginTop: 24,
    },
    adWrap: {
      width: '100%',
      alignItems: 'center',
      paddingTop: 8,
    },
    button: {
      height: 54,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.surfaceAlt,
      backgroundColor: theme.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonPrimary: {
      borderColor: theme.accent,
      backgroundColor: theme.accent,
    },
    buttonDisabled: {
      opacity: 0.4,
    },
    buttonText: {
      color: theme.textPrimary,
      fontSize: 17,
      fontWeight: '800',
      letterSpacing: 0.5,
    },
    buttonTextPrimary: {
      color: theme.accentDark,
    },
  });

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
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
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
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View style={styles.card}>
      <Text style={[styles.cardValue, { color: valueColor }]}>{value}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
  );
}

export function HomeScreen({ bestScore, level, hasSavedGame, onPlay, onContinue, onSettings }: HomeScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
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

      <View style={styles.content}>
        <View style={styles.inner}>
          <Animated.View style={logoStyle}>
            <BlockLogo blockSize={42} gap={8} />
          </Animated.View>
          <Text style={styles.subtitle}>BLOCK PUZZLE</Text>
          <View style={styles.pill}>
            <Text style={styles.pillText}>1000 LEVELS</Text>
          </View>

          <Animated.View style={[styles.statsRow, bodyStyle]}>
            <StatCard valueColor={theme.accent} label="Highest Score" value={String(bestScore)} />
            <StatCard valueColor={theme.success} label="Levels Completed" value={String(levelsCompleted)} />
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
            <MenuButton label="Play" primary onPress={onPlay} />
            <MenuButton label="Continue" onPress={onContinue} disabled={!hasSavedGame} />
            <MenuButton label="Settings" onPress={onSettings} />
          </Animated.View>
        </View>
      </View>

      <View style={styles.adWrap}>
        <BannerAdSlot slot="home" />
      </View>
    </View>
  );
}