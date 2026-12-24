import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import type { LevelCompleteInfo } from '../../hooks/useGame';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';
import { Confetti } from '../components/Confetti';
import trophyImage from '../../assets/trophy.png';
import { isMilestoneLevel, getMilestoneData } from '../../engine/milestones';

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

const createStyles = (theme: Palette, compact: boolean, haloSize: number, iconSize: number) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      overflow: 'hidden',
    },
    scrollContent: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: compact ? spacing.md : spacing.lg,
      paddingVertical: compact ? spacing.sm : spacing.md,
    },
    inner: {
      width: '100%',
      maxWidth: 420,
      alignItems: 'center',
      gap: compact ? spacing.sm : spacing.md - 2,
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
      width: haloSize,
      height: haloSize,
    },
    glowHalo: {
      position: 'absolute',
      width: haloSize,
      height: haloSize,
      borderRadius: haloSize / 2,
      backgroundColor: theme.accent,
    },
    trophyImage: {
      width: iconSize,
      height: iconSize,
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
      fontSize: compact ? 24 : 28,
      letterSpacing: 0.3,
      textAlign: 'center',
      marginTop: 2,
      lineHeight: compact ? 28 : 32,
    },
    subtitle: {
      color: theme.textSecondary,
      ...typography.body,
      fontSize: compact ? 13 : 15,
      textAlign: 'center',
      marginTop: 2,
    },

    // ── chip ──
    chip: {
      backgroundColor: theme.surfaceAlt,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: theme.line,
      paddingHorizontal: spacing.md,
      paddingVertical: 4,
    },
    chipText: {
      color: theme.accent,
      ...typography.badge,
      fontSize: compact ? 12 : 13,
    },

    // ── score card ──
    card: {
      width: '100%',
      backgroundColor: theme.surface,
      borderRadius: radius.lg,
      paddingHorizontal: compact ? spacing.sm + 2 : spacing.md,
      paddingVertical: compact ? spacing.sm : spacing.sm + 4,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.line,
    },
    cardEyebrow: {
      color: theme.textSecondary,
      ...typography.microLabel,
      fontSize: compact ? 11 : 12,
    },
    cardScore: {
      color: theme.accent,
      ...typography.valueLarge,
      fontSize: compact ? 26 : 30,
      marginTop: 1,
    },
    cardDivider: {
      alignSelf: 'stretch',
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.line,
      marginVertical: compact ? 6 : 8,
    },
    tileGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      rowGap: compact ? 6 : 8,
      width: '100%',
    },
    tile: {
      width: '48.2%',
      backgroundColor: theme.surfaceAlt,
      borderRadius: radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.line,
      paddingVertical: compact ? 7 : 9,
      paddingHorizontal: spacing.xs + 2,
      alignItems: 'center',
    },
    tileDot: {
      width: 7, height: 7, borderRadius: 4, marginBottom: 3,
    },
    tileLabel: {
      color: theme.textSecondary,
      ...typography.label,
      fontSize: compact ? 10 : 11,
      letterSpacing: 0.7,
      textAlign: 'center',
    },
    tileValue: {
      color: theme.textPrimary,
      ...typography.valueSmall,
      fontSize: compact ? 17 : 19,
      marginTop: 2,
    },

    // ── difficulty warning banner ──
    warningBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: radius.md,
      paddingHorizontal: spacing.sm + 4,
      paddingVertical: compact ? 8 : 10,
      gap: 10,
      marginTop: compact ? 6 : spacing.sm,
      alignSelf: 'stretch',
      borderWidth: 1,
    },
    warningIcon: {
      fontSize: 18,
      lineHeight: 22,
    },
    warningTextBlock: {
      flex: 1,
      minWidth: 0,
    },
    warningTitle: {
      ...typography.badge,
      fontSize: 11,
      letterSpacing: 1.2,
    },
    warningBody: {
      ...typography.body,
      fontSize: 12,
      lineHeight: 16,
      marginTop: 1,
    },

    // ── buttons ──
    actions: {
      width: '100%',
      gap: compact ? 6 : 8,
    },
    button: {
      backgroundColor: theme.surface,
      borderRadius: radius.md,
      paddingVertical: compact ? 12 : 14,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.line,
    },
    buttonPrimary: {
      backgroundColor: theme.accent,
      borderColor: theme.accent,
    },
    buttonText: {
      color: theme.textPrimary,
      ...typography.button,
      fontSize: compact ? 15 : 17,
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
  const { width, height } = useWindowDimensions();
  const compact = height < 680 || width < 360;
  const haloSize = Math.max(54, Math.min(88, Math.round(height * 0.095)));
  const iconSize = Math.max(40, Math.min(64, Math.round(height * 0.07)));
  const styles = useMemo(
    () => createStyles(theme, compact, haloSize, iconSize),
    [theme, compact, haloSize, iconSize],
  );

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
    const spring = Animated.spring(iconScale, {
      toValue: 1, friction: 5, tension: 55, delay: 150, useNativeDriver: true,
    });
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1400, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ]),
    );
    const intro = Animated.parallel([
      Animated.timing(titleAnim, { toValue: 1, duration: 500, delay: 350,  useNativeDriver: true }),
      Animated.timing(chipAnim,  { toValue: 1, duration: 400, delay: 520,  useNativeDriver: true }),
      Animated.timing(cardAnim,  { toValue: 1, duration: 500, delay: 700,  useNativeDriver: true }),
      ...statAnims.map((a, i) =>
        Animated.timing(a, { toValue: 1, duration: 420, delay: 820 + i * 90, useNativeDriver: true }),
      ),
      Animated.timing(warnAnim,    { toValue: 1, duration: 480, delay: 1180, useNativeDriver: true }),
      Animated.timing(btnAnims[0], { toValue: 1, duration: 450, delay: 1320, useNativeDriver: true }),
      Animated.timing(btnAnims[1], { toValue: 1, duration: 450, delay: 1470, useNativeDriver: true }),
    ]);

    spring.start();
    glowLoop.start();
    intro.start();

    return () => {
      spring.stop();
      glowLoop.stop();
      intro.stop();
    };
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
      <View style={styles.ambientTop} pointerEvents="none" />
      <View style={styles.ambientBottom} pointerEvents="none" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.inner}>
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
            <Text style={styles.subtitle}>Every level brings a new challenge</Text>
          </Animated.View>

          {/* ── CHIP ── */}
          <Animated.View style={[styles.chip, { opacity: chipAnim }]}>
            <Text style={styles.chipText}>Next: Level {info.nextLevel}</Text>
          </Animated.View>

          {/* ── SCORE CARD ── */}
          <Animated.View style={[styles.card, cardStyle]}>
            <Text style={styles.cardEyebrow}>Total Score</Text>
            <Text
              style={styles.cardScore}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
            >
              {info.score}
            </Text>
            <View style={styles.cardDivider} />
            <View style={styles.tileGrid}>
              {tiles.map((tile, index) => (
                <Animated.View key={tile.label} style={[styles.tile, fadeIn(statAnims[index])]}>
                  <View style={[styles.tileDot, { backgroundColor: tile.color }]} />
                  <Text
                    style={styles.tileLabel}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                  >
                    {tile.label}
                  </Text>
                  <Text
                    style={styles.tileValue}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.6}
                  >
                    {tile.value}
                  </Text>
                </Animated.View>
              ))}
            </View>

            {/* ── difficulty warning ── shown when next level is a milestone */}
            {nextMilestone ? (
              <Animated.View
                style={[
                  styles.warningBanner,
                  {
                    backgroundColor: nextMilestone.color + '18',
                    borderColor: nextMilestone.color + '55',
                    opacity: warnAnim,
                    transform: [
                      {
                        translateY: warnAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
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
              <TouchableOpacity
                activeOpacity={0.82}
                accessibilityRole="button"
                onPress={onNextLevel}
                style={[styles.button, styles.buttonPrimary]}
              >
                <Text style={[styles.buttonText, styles.buttonTextPrimary]}>Next Level</Text>
              </TouchableOpacity>
            </Animated.View>
            <Animated.View style={fadeIn(btnAnims[1])}>
              <TouchableOpacity
                activeOpacity={0.82}
                accessibilityRole="button"
                onPress={onHome}
                style={styles.button}
              >
                <Text style={styles.buttonText}>Home</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      </ScrollView>

      <Confetti />
    </View>
  );
}