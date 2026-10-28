import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { MilestoneData } from '../../engine/milestones';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';
import { Confetti } from '../components/Confetti';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface MilestoneScreenProps {
  data: MilestoneData;
  /** Called when user taps "Continue" — navigates to game */
  onContinue: () => void;
  /** Called when user taps "Home" */
  onHome: () => void;
}

// ─── helpers ────────────────────────────────────────────────────────────────

function fadeSlideUp(
  value: Animated.Value,
  dist = 24,
): {
  opacity: Animated.AnimatedInterpolation<string | number>;
  transform: Array<{ translateY: Animated.AnimatedInterpolation<string | number> }>;
} {
  return {
    opacity: value,
    transform: [
      { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [dist, 0] }) },
    ],
  };
}

// ─── styles ─────────────────────────────────────────────────────────────────

const createStyles = (theme: Palette, accentColor: string) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.background,
      alignItems: 'center',
      justifyContent: 'space-evenly',
      paddingHorizontal: spacing.lg,
      paddingTop: SCREEN_H * 0.03,
      paddingBottom: SCREEN_H * 0.03,
      overflow: 'hidden',
    },

    // ── radial burst blobs ──
    blobCenter: {
      position: 'absolute',
      width: SCREEN_W * 1.2,
      height: SCREEN_W * 1.2,
      borderRadius: (SCREEN_W * 1.2) / 2,
      backgroundColor: accentColor,
      opacity: 0.07,
      top: SCREEN_H * 0.5 - (SCREEN_W * 1.2) / 2,
      left: -(SCREEN_W * 0.1),
    },
    blobTopLeft: {
      position: 'absolute',
      top: -100, left: -100,
      width: 240, height: 240, borderRadius: 120,
      backgroundColor: accentColor, opacity: 0.05,
    },
    blobBottomRight: {
      position: 'absolute',
      bottom: -100, right: -100,
      width: 260, height: 260, borderRadius: 130,
      backgroundColor: accentColor, opacity: 0.05,
    },

    // ── ring ──
    ringScene: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    ringOuter: {
      position: 'absolute',
      width: Math.round(SCREEN_H * 0.2),
      height: Math.round(SCREEN_H * 0.2),
      borderRadius: Math.round(SCREEN_H * 0.1),
      borderWidth: 2,
      borderColor: accentColor,
    },
    ringInner: {
      position: 'absolute',
      width: Math.round(SCREEN_H * 0.155),
      height: Math.round(SCREEN_H * 0.155),
      borderRadius: Math.round(SCREEN_H * 0.0775),
      backgroundColor: accentColor,
      opacity: 0.12,
    },
    badge: {
      fontSize: Math.round(SCREEN_H * 0.065),
      lineHeight: Math.round(SCREEN_H * 0.085),
      textAlign: 'center',
    },

    // ── divider ──
    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '80%',
      maxWidth: 300,
      gap: spacing.sm,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: accentColor,
      opacity: 0.3,
    },
    dividerDot: {
      width: 6, height: 6, borderRadius: 3,
      backgroundColor: accentColor, opacity: 0.7,
    },

    // ── level chip ──
    chapterLabel: {
      color: accentColor,
      ...typography.label,
      letterSpacing: 3,
      textAlign: 'center',
    },
    levelBadge: {
      marginTop: 6,
      backgroundColor: accentColor,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: 4,
      alignSelf: 'center',
    },
    levelBadgeText: {
      color: theme.background,
      ...typography.badge,
      letterSpacing: 1,
    },

    // ── text ──
    textBlock: {
      alignItems: 'center',
      gap: 6,
    },
    headline: {
      color: theme.textPrimary,
      fontSize: 32,
      fontWeight: '900',
      letterSpacing: 0.5,
      textAlign: 'center',
    },
    flavour: {
      color: theme.textSecondary,
      ...typography.body,
      textAlign: 'center',
      lineHeight: 22,
      maxWidth: 300,
    },

    // ── stat row ──
    statRow: {
      flexDirection: 'row',
      gap: spacing.md,
    },
    statPill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surfaceAlt,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: 6,
      gap: 6,
    },
    statDot: {
      width: 7, height: 7, borderRadius: 4,
      backgroundColor: accentColor,
    },
    statText: {
      color: theme.textSecondary,
      ...typography.microLabel,
    },
    statValue: {
      color: theme.textPrimary,
      ...typography.badge,
    },

    // ── actions ──
    actions: {
      width: '100%', maxWidth: 400, gap: 8,
    },
    button: {
      borderRadius: radius.md,
      paddingVertical: 14,
      alignItems: 'center',
      borderWidth: 1,
    },
    buttonPrimary: {
      backgroundColor: accentColor,
      borderColor: accentColor,
    },
    buttonSecondary: {
      backgroundColor: theme.surface,
      borderColor: theme.line,
    },
    buttonTextPrimary: {
      color: theme.background,
      ...typography.button,
    },
    buttonTextSecondary: {
      color: theme.textPrimary,
      ...typography.button,
    },
  });

// ─── component ──────────────────────────────────────────────────────────────

export function MilestoneScreen({ data, onContinue, onHome }: MilestoneScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme, data.color), [theme, data.color]);

  // animation values
  const ringScale   = useRef(new Animated.Value(0)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const pulse       = useRef(new Animated.Value(0)).current;
  const badgeScale  = useRef(new Animated.Value(0)).current;
  const flashAnim   = useRef(new Animated.Value(0)).current;
  const dividerAnim = useRef(new Animated.Value(0)).current;
  const chapterAnim = useRef(new Animated.Value(0)).current;
  const headlineAnim = useRef(new Animated.Value(0)).current;
  const flavourAnim = useRef(new Animated.Value(0)).current;
  const statAnim    = useRef(new Animated.Value(0)).current;
  const btnAnims    = useRef(Array.from({ length: 2 }, () => new Animated.Value(0))).current;

  useEffect(() => {
    // 1. quick flash overlay
    Animated.sequence([
      Animated.timing(flashAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
      Animated.timing(flashAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();

    // 2. ring + badge pop-in
    Animated.parallel([
      Animated.spring(ringScale, {
        toValue: 1, friction: 4, tension: 60, delay: 100, useNativeDriver: true,
      }),
      Animated.timing(ringOpacity, {
        toValue: 1, duration: 300, delay: 100, useNativeDriver: true,
      }),
      Animated.spring(badgeScale, {
        toValue: 1, friction: 4, tension: 50, delay: 220, useNativeDriver: true,
      }),
    ]).start();

    // 3. continuous ring pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    ).start();

    // 4. staggered text reveal
    Animated.parallel([
      Animated.timing(dividerAnim, { toValue: 1, duration: 400, delay: 500,  useNativeDriver: true }),
      Animated.timing(chapterAnim, { toValue: 1, duration: 450, delay: 650,  useNativeDriver: true }),
      Animated.timing(headlineAnim,{ toValue: 1, duration: 500, delay: 800,  useNativeDriver: true }),
      Animated.timing(flavourAnim, { toValue: 1, duration: 450, delay: 980,  useNativeDriver: true }),
      Animated.timing(statAnim,    { toValue: 1, duration: 420, delay: 1150, useNativeDriver: true }),
      Animated.timing(btnAnims[0], { toValue: 1, duration: 450, delay: 1350, useNativeDriver: true }),
      Animated.timing(btnAnims[1], { toValue: 1, duration: 450, delay: 1500, useNativeDriver: true }),
    ]).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pulseScale   = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });
  const flashOpacity = flashAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.18] });

  return (
    <View style={styles.root}>
      {/* ── ambient blobs ── */}
      <View style={styles.blobCenter} />
      <View style={styles.blobTopLeft} />
      <View style={styles.blobBottomRight} />

      {/* ── full-screen flash on enter ── */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: data.color, opacity: flashOpacity },
        ]}
      />

      {/* ── ring + badge ── */}
      <View style={styles.ringScene}>
        {/* outer pulsing ring */}
        <Animated.View
          style={[
            styles.ringOuter,
            {
              opacity: Animated.multiply(ringOpacity, pulseOpacity),
              transform: [
                { scale: Animated.multiply(ringScale, pulseScale) },
              ],
            },
          ]}
        />
        {/* inner glow */}
        <Animated.View
          style={[
            styles.ringInner,
            { opacity: ringOpacity, transform: [{ scale: ringScale }] },
          ]}
        />
        {/* badge emoji */}
        <Animated.Text
          style={[styles.badge, { transform: [{ scale: badgeScale }] }]}
          accessibilityLabel={`Milestone badge: ${data.badge}`}
        >
          {data.badge}
        </Animated.Text>
      </View>

      {/* ── divider ── */}
      <Animated.View style={[styles.dividerRow, fadeSlideUp(dividerAnim, 12)]}>
        <View style={styles.dividerLine} />
        <View style={styles.dividerDot} />
        <View style={styles.dividerLine} />
      </Animated.View>

      {/* ── chapter label + level badge ── */}
      <Animated.View style={[{ alignItems: 'center' }, fadeSlideUp(chapterAnim)]}>
        <Text style={styles.chapterLabel}>Chapter Unlocked</Text>
        <View style={styles.levelBadge}>
          <Text style={styles.levelBadgeText}>LEVEL {data.level}</Text>
        </View>
      </Animated.View>

      {/* ── headline + flavour ── */}
      <View style={styles.textBlock}>
        <Animated.Text style={[styles.headline, fadeSlideUp(headlineAnim)]}>
          {data.chapter}
        </Animated.Text>
        <Animated.Text style={[styles.flavour, fadeSlideUp(flavourAnim)]}>
          {data.flavour}
        </Animated.Text>
      </View>

      {/* ── buttons ── */}
      <View style={styles.actions}>
        <Animated.View style={fadeSlideUp(btnAnims[0])}>
          <View
            accessibilityRole="button"
            onTouchEnd={onContinue}
            style={[styles.button, styles.buttonPrimary]}
          >
            <Text style={styles.buttonTextPrimary}>Continue →</Text>
          </View>
        </Animated.View>
        <Animated.View style={fadeSlideUp(btnAnims[1])}>
          <View
            accessibilityRole="button"
            onTouchEnd={onHome}
            style={[styles.button, styles.buttonSecondary]}
          >
            <Text style={styles.buttonTextSecondary}>Home</Text>
          </View>
        </Animated.View>
      </View>

      <Confetti count={70} />
    </View>
  );
}
