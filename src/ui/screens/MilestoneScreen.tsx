import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import type { MilestoneData } from '../../engine/milestones';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';
import { Confetti } from '../components/Confetti';

const ACCENT_INK = '#121521';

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

const createStyles = (
  theme: Palette,
  accentColor: string,
  screenW: number,
  screenH: number,
  compact: boolean,
) => {
  const ringOuterSize = Math.max(104, Math.min(168, Math.round(screenH * 0.2)));
  const ringInnerSize = Math.round(ringOuterSize * 0.77);
  const badgeSize = Math.max(36, Math.min(54, Math.round(ringOuterSize * 0.34)));
  const centerBlobSize = Math.min(screenW * 1.15, 560);

  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.background,
      overflow: 'hidden',
    },
    scrollContent: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: compact ? spacing.md : spacing.lg,
      paddingVertical: compact ? spacing.md : spacing.lg,
    },
    inner: {
      width: '100%',
      maxWidth: 420,
      alignItems: 'center',
      gap: compact ? spacing.md : spacing.lg,
    },

    // ── radial burst blobs ──
    blobCenter: {
      position: 'absolute',
      width: centerBlobSize,
      height: centerBlobSize,
      borderRadius: centerBlobSize / 2,
      backgroundColor: accentColor,
      opacity: 0.07,
      top: screenH * 0.5 - centerBlobSize / 2,
      left: screenW * 0.5 - centerBlobSize / 2,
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
      width: ringOuterSize,
      height: ringOuterSize,
      alignItems: 'center',
      justifyContent: 'center',
    },
    ringOuter: {
      position: 'absolute',
      width: ringOuterSize,
      height: ringOuterSize,
      borderRadius: ringOuterSize / 2,
      borderWidth: 2,
      borderColor: accentColor,
    },
    ringInner: {
      position: 'absolute',
      width: ringInnerSize,
      height: ringInnerSize,
      borderRadius: ringInnerSize / 2,
      backgroundColor: accentColor,
      opacity: 0.14,
    },
    badge: {
      fontSize: badgeSize,
      lineHeight: Math.round(badgeSize * 1.3),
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
      opacity: 0.35,
    },
    dividerDot: {
      width: 6, height: 6, borderRadius: 3,
      backgroundColor: accentColor, opacity: 0.8,
    },

    // ── level chip ──
    chapterBlock: {
      alignItems: 'center',
    },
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
      color: ACCENT_INK,
      ...typography.badge,
      letterSpacing: 1,
    },

    // ── text ──
    textBlock: {
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: spacing.xs,
    },
    headline: {
      color: theme.textPrimary,
      fontSize: compact ? 26 : 32,
      fontWeight: '900',
      letterSpacing: 0.5,
      textAlign: 'center',
    },
    flavour: {
      color: theme.textSecondary,
      ...typography.body,
      fontSize: compact ? 14 : 15,
      textAlign: 'center',
      lineHeight: compact ? 20 : 22,
      maxWidth: 300,
    },

    // ── actions ──
    actions: {
      width: '100%',
      gap: compact ? 8 : 10,
      marginTop: compact ? 0 : spacing.xs,
    },
    button: {
      borderRadius: radius.md,
      paddingVertical: compact ? 12 : 14,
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
      color: ACCENT_INK,
      ...typography.button,
      fontSize: compact ? 15 : 17,
    },
    buttonTextSecondary: {
      color: theme.textPrimary,
      ...typography.button,
      fontSize: compact ? 15 : 17,
    },
  });
};

// ─── component ──────────────────────────────────────────────────────────────

export function MilestoneScreen({ data, onContinue, onHome }: MilestoneScreenProps) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const compact = height < 680 || width < 360;
  const styles = useMemo(
    () => createStyles(theme, data.color, width, height, compact),
    [theme, data.color, width, height, compact],
  );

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
  const btnAnims    = useRef(Array.from({ length: 2 }, () => new Animated.Value(0))).current;

  useEffect(() => {
    const flash = Animated.sequence([
      Animated.timing(flashAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
      Animated.timing(flashAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]);

    const popIn = Animated.parallel([
      Animated.spring(ringScale, {
        toValue: 1, friction: 4, tension: 60, delay: 100, useNativeDriver: true,
      }),
      Animated.timing(ringOpacity, {
        toValue: 1, duration: 300, delay: 100, useNativeDriver: true,
      }),
      Animated.spring(badgeScale, {
        toValue: 1, friction: 4, tension: 50, delay: 220, useNativeDriver: true,
      }),
    ]);

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );

    const reveal = Animated.parallel([
      Animated.timing(dividerAnim, { toValue: 1, duration: 400, delay: 500,  useNativeDriver: true }),
      Animated.timing(chapterAnim, { toValue: 1, duration: 450, delay: 650,  useNativeDriver: true }),
      Animated.timing(headlineAnim,{ toValue: 1, duration: 500, delay: 800,  useNativeDriver: true }),
      Animated.timing(flavourAnim, { toValue: 1, duration: 450, delay: 980,  useNativeDriver: true }),
      Animated.timing(btnAnims[0], { toValue: 1, duration: 450, delay: 1200, useNativeDriver: true }),
      Animated.timing(btnAnims[1], { toValue: 1, duration: 450, delay: 1350, useNativeDriver: true }),
    ]);

    flash.start();
    popIn.start();
    pulseLoop.start();
    reveal.start();

    return () => {
      flash.stop();
      popIn.stop();
      pulseLoop.stop();
      reveal.stop();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pulseScale   = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });
  const flashOpacity = flashAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.18] });

  return (
    <View style={styles.root}>
      {/* ── ambient blobs ── */}
      <View style={styles.blobCenter} pointerEvents="none" />
      <View style={styles.blobTopLeft} pointerEvents="none" />
      <View style={styles.blobBottomRight} pointerEvents="none" />

      {/* ── full-screen flash on enter ── */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: data.color, opacity: flashOpacity },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.inner}>
          {/* ── ring + badge ── */}
          <View style={styles.ringScene}>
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
            <Animated.View
              style={[
                styles.ringInner,
                { opacity: ringOpacity, transform: [{ scale: ringScale }] },
              ]}
            />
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
          <Animated.View style={[styles.chapterBlock, fadeSlideUp(chapterAnim)]}>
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
              <TouchableOpacity
                activeOpacity={0.82}
                accessibilityRole="button"
                onPress={onContinue}
                style={[styles.button, styles.buttonPrimary]}
              >
                <Text style={styles.buttonTextPrimary}>Continue →</Text>
              </TouchableOpacity>
            </Animated.View>
            <Animated.View style={fadeSlideUp(btnAnims[1])}>
              <TouchableOpacity
                activeOpacity={0.82}
                accessibilityRole="button"
                onPress={onHome}
                style={[styles.button, styles.buttonSecondary]}
              >
                <Text style={styles.buttonTextSecondary}>Home</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      </ScrollView>

      <Confetti count={70} />
    </View>
  );
}
