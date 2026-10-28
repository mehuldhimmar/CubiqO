import { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Image, StyleSheet, Text, View } from 'react-native';
import type { LevelCompleteInfo } from '../../hooks/useGame';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';
import { Confetti } from '../components/Confetti';
import trophyImage from '../../assets/trophy.png';
import { isMilestoneLevel, getMilestoneData } from '../../engine/milestones';

const { height: SCREEN_H } = Dimensions.get('window');

const HALO_SIZE = Math.round(SCREEN_H * 0.095);
const ICON_SIZE = Math.round(SCREEN_H * 0.07);

interface LevelCompleteScreenProps {
  info: LevelCompleteInfo;
  onNextLevel: () => void;
  onHome: () => void;
}

interface StatTile {
  label: string;
  value: number;
  color: string;
}

function fadeIn(value: Animated.Value): {
  opacity: Animated.AnimatedInterpolation<string | number>;
  transform: Array<{ translateY: Animated.AnimatedInterpolation<string | number> }>;
} {
  return {
    opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
    transform: [
      {
        translateY: value.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }),
      },
    ],
  };
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      alignItems: 'center',
      justifyContent: 'space-evenly',
      paddingHorizontal: spacing.lg,
      paddingTop: SCREEN_H * 0.02,
      paddingBottom: SCREEN_H * 0.025,
      overflow: 'hidden',
    },

    // ── ambient blobs ──
    ambientTop: {
      position: 'absolute',
      top: -120, left: -120,
      width: 260, height: 260, borderRadius: 130,
      backgroundColor: theme.accent, opacity: 0.06,
    },
    ambientBottom: {
      position: 'absolute',
      bottom: -120, right: -120,
      width: 280, height: 280, borderRadius: 140,
      backgroundColor: theme.success, opacity: 0.05,
    },

    // ── icon ──
    iconScene: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    glowHalo: {
      position: 'absolute',
      width: HALO_SIZE,
      height: HALO_SIZE,
      borderRadius: HALO_SIZE / 2,
      backgroundColor: theme.accent,
    },
    trophyImage: {
      width: ICON_SIZE,
      height: ICON_SIZE,
      shadowColor: theme.accent,
      shadowOpacity: 0.55,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 5 },
      elevation: 10,
    },

    // ── title block ──
    titleBlock: {
      alignItems: 'center',
    },
    eyebrow: {
      color: theme.success,
      ...typography.label,
      letterSpacing: 3,
      textAlign: 'center',
    },
    title: {
      color: theme.textPrimary,
      ...typography.screenTitle,
      letterSpacing: 0.3, textAlign: 'center',
      marginTop: 2, lineHeight: 32,
    },
    subtitle: {
      color: theme.textSecondary,
      ...typography.body,
      textAlign: 'center', marginTop: 2,
    },

    // ── chip ──
    chip: {
      backgroundColor: theme.surfaceAlt,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: 4,
    },
    chipText: {
      color: theme.accent,
      ...typography.badge,
    },

    // ── score card ──
    card: {
      width: '100%',
      maxWidth: 400,
      backgroundColor: theme.surface,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      alignItems: 'center',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.line,
    },
    cardEyebrow: {
      color: theme.textSecondary,
      ...typography.microLabel,
    },
    cardScore: {
      color: theme.accent,
      ...typography.valueLarge,
      marginTop: 1,
    },
    cardDivider: {
      alignSelf: 'stretch',
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.line,
      marginVertical: 8,
    },
    tileGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      rowGap: 8,
      width: '100%',
    },
    tile: {
      width: '47%',
      backgroundColor: theme.surfaceAlt,
      borderRadius: radius.md,
      paddingVertical: 8,
      alignItems: 'center',
    },
    tileDot: {
      width: 7, height: 7, borderRadius: 4, marginBottom: 3,
    },
    tileLabel: {
      color: theme.textSecondary,
      ...typography.label,
      textAlign: 'center',
    },
    tileValue: {
      color: theme.textPrimary,
      ...typography.valueSmall,
      marginTop: 2,
    },

    // ── difficulty warning banner ──
    warningBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: 10,
      gap: 10,
      marginTop: 2,
      borderWidth: 1,
    },
    warningIcon: {
      fontSize: 18,
      lineHeight: 22,
    },
    warningTextBlock: {
      flex: 1,
    },
    warningTitle: {
      ...typography.badge,
      fontSize: 12,
      letterSpacing: 1.5,
    },
    warningBody: {
      ...typography.body,
      fontSize: 13,
      lineHeight: 18,
      marginTop: 1,
    },

    // ── buttons ──
    actions: {
      width: '100%', maxWidth: 400, gap: 8,
    },
    button: {
      backgroundColor: theme.surface,
      borderRadius: radius.md,
      paddingVertical: 12,
      alignItems: 'center',
      borderWidth: 1, borderColor: theme.line,
    },
    buttonPrimary: {
      backgroundColor: theme.accent, borderColor: theme.accent,
    },
    buttonText: {
      color: theme.textPrimary,
      ...typography.button,
    },
    buttonTextPrimary: {
      color: theme.accentDark,
    },
  });

export function LevelCompleteScreen({
  info,
  onNextLevel,
  onHome,
}: LevelCompleteScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const iconScale = useRef(new Animated.Value(0)).current;
  const glow      = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const chipAnim  = useRef(new Animated.Value(0)).current;
  const cardAnim  = useRef(new Animated.Value(0)).current;
  const statAnims = useRef(Array.from({ length: 4 }, () => new Animated.Value(0))).current;
  const btnAnims  = useRef(Array.from({ length: 2 }, () => new Animated.Value(0))).current;
  const warnAnim  = useRef(new Animated.Value(0)).current;

  // Compute milestone warning data once — nextLevel is a milestone
  const nextMilestone = isMilestoneLevel(info.nextLevel)
    ? getMilestoneData(info.nextLevel)
    : null;

  const tiles: StatTile[] = [
    { label: 'Level Score',   value: info.levelScore,        color: theme.accent  },
    { label: 'Best Score',    value: info.bestScore,         color: theme.success },
    { label: 'Lines Cleared', value: info.totalLinesCleared, color: '#4F8CFF'      },
    { label: 'Highest Combo', value: info.highestCombo,      color: '#B388FF'      },
  ];

  useEffect(() => {
    Animated.spring(iconScale, {
      toValue: 1, friction: 5, tension: 55, delay: 150, useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1400, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ]),
    ).start();

    Animated.parallel([
      Animated.timing(titleAnim, { toValue: 1, duration: 500, delay: 350,  useNativeDriver: true }),
      Animated.timing(chipAnim,  { toValue: 1, duration: 400, delay: 520,  useNativeDriver: true }),
      Animated.timing(cardAnim,  { toValue: 1, duration: 500, delay: 700,  useNativeDriver: true }),
      ...statAnims.map((a, i) =>
        Animated.timing(a, { toValue: 1, duration: 420, delay: 820 + i * 90, useNativeDriver: true }),
      ),
      Animated.timing(warnAnim,    { toValue: 1, duration: 480, delay: 1180, useNativeDriver: true }),
      Animated.timing(btnAnims[0], { toValue: 1, duration: 450, delay: 1320, useNativeDriver: true }),
      Animated.timing(btnAnims[1], { toValue: 1, duration: 450, delay: 1470, useNativeDriver: true }),
    ]).start();
  }, [iconScale, glow, titleAnim, chipAnim, cardAnim, statAnims, warnAnim, btnAnims]);

  const glowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.22] });
  const glowScale   = glow.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.06] });

  const titleStyle = {
    opacity: titleAnim,
    transform: [{ translateY: titleAnim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
  };
  const iconInnerStyle = {
    transform: [{ scale: iconScale }],
  };
  const cardStyle = {
    opacity: cardAnim,
    transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
  };

  return (
    <View style={styles.container}>
      {/* ambient blobs */}
      <View style={styles.ambientTop} />
      <View style={styles.ambientBottom} />

      {/* ── ICON ── */}
      <View style={styles.iconScene}>
        <Animated.View
          style={[styles.glowHalo, { opacity: glowOpacity, transform: [{ scale: glowScale }] }]}
        />
        <Animated.View style={iconInnerStyle}>
          <Image
            source={trophyImage}
            style={styles.trophyImage}
            resizeMode="contain"
            accessibilityLabel="Trophy"
          />
        </Animated.View>
      </View>

      {/* ── TITLE ── */}
      <Animated.View style={[styles.titleBlock, titleStyle]}>
        <Text style={styles.eyebrow}>Congratulations</Text>
        <Text style={styles.title}>Level {info.completedLevel}{'\n'}Complete!</Text>
        <Text style={styles.subtitle}>On your way through all 1000 levels</Text>
      </Animated.View>

      {/* ── CHIP ── */}
      <Animated.View style={[styles.chip, { opacity: chipAnim }]}>
        <Text style={styles.chipText}>Next: Level {info.nextLevel}</Text>
      </Animated.View>

      {/* ── SCORE CARD ── */}
      <Animated.View style={[styles.card, cardStyle]}>
        <Text style={styles.cardEyebrow}>Total Score</Text>
        <Text style={styles.cardScore}>{info.score}</Text>
        <View style={styles.cardDivider} />
        <View style={styles.tileGrid}>
          {tiles.map((tile, index) => (
            <Animated.View key={tile.label} style={[styles.tile, fadeIn(statAnims[index])]}>
              <View style={[styles.tileDot, { backgroundColor: tile.color }]} />
              <Text style={styles.tileLabel}>{tile.label}</Text>
              <Text style={styles.tileValue}>{tile.value}</Text>
            </Animated.View>
          ))}
        </View>

        {/* ── difficulty warning ── shown when next level is a milestone */}
        {nextMilestone ? (
          <Animated.View
            style={[
              styles.warningBanner,
              {
                backgroundColor: nextMilestone.color + '18', // 9% opacity tint
                borderColor: nextMilestone.color + '55',     // 33% opacity border
                opacity: warnAnim,
                transform: [
                  {
                    translateY: warnAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [10, 0],
                    }),
                  },
                ],
                marginTop: spacing.sm,
                alignSelf: 'stretch',
              },
            ]}
          >
            <Text style={styles.warningIcon}>{nextMilestone.badge}</Text>
            <View style={styles.warningTextBlock}>
              <Text style={[styles.warningTitle, { color: nextMilestone.color }]}>
                MILESTONE AHEAD · LEVEL {nextMilestone.level}
              </Text>
              <Text style={[styles.warningBody, { color: theme.textSecondary }]}>
                {nextMilestone.flavour}
              </Text>
            </View>
          </Animated.View>
        ) : null}
      </Animated.View>

      {/* ── BUTTONS ── */}
      <View style={styles.actions}>
        <Animated.View style={fadeIn(btnAnims[0])}>
          <View
            accessibilityRole="button"
            onTouchEnd={onNextLevel}
            style={[styles.button, styles.buttonPrimary]}
          >
            <Text style={[styles.buttonText, styles.buttonTextPrimary]}>Next Level</Text>
          </View>
        </Animated.View>
        <Animated.View style={fadeIn(btnAnims[1])}>
          <View accessibilityRole="button" onTouchEnd={onHome} style={styles.button}>
            <Text style={styles.buttonText}>Home</Text>
          </View>
        </Animated.View>
      </View>

      <Confetti />
    </View>
  );
}