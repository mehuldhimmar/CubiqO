import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { BlockLogo } from '../components/BlockLogo';
import { useTheme, type Palette, radius, spacing } from '../theme';
import { BannerAdSlot } from '../../ads/BannerAdSlot';
import { MAX_LEVEL } from '../../engine/levels';

interface HomeScreenProps {
  bestScore: number;
  level: number;
  hasSavedGame: boolean;
  onPlay: () => void;
  onContinue: () => void;
  onSettings: () => void;
}

const createStyles = (theme: Palette, compact: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      overflow: 'hidden',
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: compact ? spacing.md : spacing.lg,
      paddingTop: compact ? spacing.sm : spacing.md,
      paddingBottom: compact ? spacing.xs : spacing.sm,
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
      marginTop: compact ? 14 : 20,
      color: theme.textSecondary,
      fontSize: compact ? 12 : 14,
      fontWeight: '700',
      letterSpacing: compact ? 4 : 5,
      textTransform: 'uppercase',
      textAlign: 'center',
    },
    pill: {
      marginTop: compact ? 6 : 8,
      paddingHorizontal: 14,
      paddingVertical: compact ? 5 : 6,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: theme.line,
      backgroundColor: theme.surface,
    },
    pillText: {
      color: theme.accent,
      fontSize: compact ? 11 : 13,
      fontWeight: '700',
      letterSpacing: 1.5,
    },
    statsRow: {
      flexDirection: 'row',
      width: '100%',
      gap: compact ? spacing.sm + 2 : spacing.md,
      marginTop: compact ? 16 : 22,
    },
    card: {
      flex: 1,
      minWidth: 0,
      minHeight: compact ? 84 : 102,
      backgroundColor: theme.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: theme.line,
      paddingVertical: compact ? 14 : 18,
      paddingHorizontal: spacing.sm + 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardValue: {
      color: theme.textPrimary,
      fontSize: compact ? 24 : 30,
      fontWeight: '800',
    },
    cardLabel: {
      marginTop: 4,
      color: theme.textSecondary,
      fontSize: compact ? 10 : 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1.0,
      textAlign: 'center',
    },
    levelCard: {
      width: '100%',
      marginTop: compact ? spacing.sm + 2 : spacing.md,
      backgroundColor: theme.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: theme.line,
      paddingVertical: compact ? 12 : 14,
      paddingHorizontal: spacing.md,
    },
    levelHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    levelLabel: {
      color: theme.textSecondary,
      fontSize: compact ? 11 : 12,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    levelValue: {
      color: theme.textPrimary,
      fontSize: compact ? 14 : 15,
      fontWeight: '800',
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
      gap: compact ? spacing.sm + 2 : spacing.md - 2,
      marginTop: compact ? 16 : 22,
    },
    adWrap: {
      width: '100%',
      alignItems: 'center',
      paddingTop: spacing.xs,
      paddingBottom: spacing.xs,
    },
    button: {
      height: compact ? 48 : 54,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.line,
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
      fontSize: compact ? 16 : 17,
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
  styles,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      style={[styles.button, primary && styles.buttonPrimary, disabled && styles.buttonDisabled]}
    >
      <Text style={[styles.buttonText, primary && styles.buttonTextPrimary]}>{label}</Text>
    </TouchableOpacity>
  );
}

function StatCard({
  valueColor,
  label,
  value,
  styles,
}: {
  valueColor: string;
  label: string;
  value: string;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.card}>
      <Text
        style={[styles.cardValue, { color: valueColor }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.6}
      >
        {value}
      </Text>
      <Text style={styles.cardLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

export function HomeScreen({ bestScore, level, hasSavedGame, onPlay, onContinue, onSettings }: HomeScreenProps) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const compact = height < 680 || width < 360;
  const styles = useMemo(() => createStyles(theme, compact), [theme, compact]);

  // Ensure the 6-letter BlockLogo always fits horizontally inside the padded screen.
  const horizontalPadding = (compact ? spacing.md : spacing.lg) * 2;
  const maxLogoWidth = Math.min(width - horizontalPadding, 420);
  const logoGap = width < 350 ? 5 : 8;
  const logoBlockSize = Math.max(28, Math.min(44, Math.floor((maxLogoWidth - logoGap * 5) / 6)));

  const logoAnim = useRef(new Animated.Value(0)).current;
  const bodyAnim = useRef(new Animated.Value(0)).current;
  const actionsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.stagger(140, [
      Animated.spring(logoAnim, {
        toValue: 1,
        friction: 6,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.timing(bodyAnim, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(actionsAnim, { toValue: 1, duration: 380, useNativeDriver: true }),
    ]);
    anim.start();
    return () => anim.stop();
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
  const progressWidthStyle = { width: `${levelPercent}%` as const };

  return (
    <View style={styles.container}>
      <View style={styles.glowTop} pointerEvents="none" />
      <View style={styles.glowBottom} pointerEvents="none" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.inner}>
          <Animated.View style={logoStyle}>
            <BlockLogo blockSize={logoBlockSize} gap={logoGap} />
          </Animated.View>
          <Text style={styles.subtitle}>BLOCK PUZZLE</Text>
          <View style={styles.pill}>
            <Text style={styles.pillText}>LEVEL UP</Text>
          </View>

          <Animated.View style={[styles.statsRow, bodyStyle]}>
            <StatCard valueColor={theme.accent} label="Highest Score" value={String(bestScore)} styles={styles} />
            <StatCard valueColor={theme.success} label="Levels Completed" value={String(levelsCompleted)} styles={styles} />
          </Animated.View>

          <Animated.View style={[styles.levelCard, bodyStyle]}>
            <View style={styles.levelHeader}>
              <Text style={styles.levelLabel}>Current Level</Text>
              <Text style={styles.levelValue}>{level} / {MAX_LEVEL}</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, progressWidthStyle]} />
            </View>
          </Animated.View>

          <Animated.View style={[styles.actions, actionsStyle]}>
            <MenuButton label="Play" primary onPress={onPlay} styles={styles} />
            <MenuButton label="Continue" onPress={onContinue} disabled={!hasSavedGame} styles={styles} />
            <MenuButton label="Settings" onPress={onSettings} styles={styles} />
          </Animated.View>
        </View>
      </ScrollView>

      <View style={styles.adWrap}>
        <BannerAdSlot slot="home" />
      </View>
    </View>
  );
}