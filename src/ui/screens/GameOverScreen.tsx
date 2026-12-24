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
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import type { GameState } from '../../engine';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';
import { useInterstitialAd } from '../../ads/useInterstitialAd';

interface GameOverScreenProps {
  game: GameState;
  onRetryLevel: () => void;
  onHome: () => void;
}

const createStyles = (theme: Palette, compact: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      overflow: 'hidden',
    },
    ambientTop: {
      position: 'absolute',
      top: -110,
      left: -110,
      width: 240,
      height: 240,
      borderRadius: 120,
      backgroundColor: theme.danger,
      opacity: 0.07,
    },
    ambientBottom: {
      position: 'absolute',
      bottom: -110,
      right: -110,
      width: 260,
      height: 260,
      borderRadius: 130,
      backgroundColor: theme.accent,
      opacity: 0.06,
    },
    scrollContent: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: compact ? spacing.md : spacing.lg,
      paddingVertical: compact ? spacing.sm : spacing.md,
    },
    content: {
      width: '100%',
      maxWidth: 420,
      alignItems: 'center',
    },
    iconRing: {
      width: compact ? 52 : 64,
      height: compact ? 52 : 64,
      borderRadius: compact ? 26 : 32,
      backgroundColor: theme.danger + '1F',
      borderWidth: 1.5,
      borderColor: theme.danger + '55',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: compact ? spacing.xs : spacing.sm,
    },
    title: {
      color: theme.danger,
      ...typography.screenTitle,
      fontSize: compact ? 24 : 28,
      textAlign: 'center',
    },
    subtitle: {
      color: theme.textSecondary,
      ...typography.body,
      fontSize: compact ? 13 : 15,
      textAlign: 'center',
      marginTop: 2,
    },
    newBestPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: 4,
      borderRadius: radius.pill,
      backgroundColor: theme.accent + '22',
      borderWidth: 1,
      borderColor: theme.accent + '66',
    },
    newBestText: {
      color: theme.accent,
      ...typography.badge,
      fontSize: compact ? 12 : 13,
    },
    card: {
      width: '100%',
      backgroundColor: theme.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: theme.line,
      padding: compact ? spacing.sm + 2 : spacing.md,
      gap: compact ? spacing.xs + 2 : spacing.sm,
      marginTop: compact ? spacing.sm + 2 : spacing.md,
      marginBottom: compact ? spacing.sm + 2 : spacing.md,
    },
    row: {
      flexDirection: 'row',
      gap: compact ? spacing.xs + 2 : spacing.sm,
    },
    statTile: {
      flex: 1,
      minWidth: 0,
      backgroundColor: theme.surfaceAlt,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.line,
      paddingVertical: compact ? spacing.xs + 3 : spacing.sm + 2,
      paddingHorizontal: spacing.xs + 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    statTileHighlight: {
      backgroundColor: theme.danger + '16',
      borderColor: theme.danger + '66',
    },
    statTileAccent: {
      backgroundColor: theme.accent + '14',
      borderColor: theme.accent + '55',
    },
    statDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginBottom: 4,
    },
    statLabel: {
      color: theme.textSecondary,
      ...typography.label,
      fontSize: compact ? 10 : 11,
      textAlign: 'center',
      letterSpacing: 0.7,
    },
    statValue: {
      color: theme.textPrimary,
      ...typography.value,
      fontSize: compact ? 20 : 24,
      marginTop: 2,
    },
    statValueHighlight: {
      color: theme.danger,
    },
    statValueAccent: {
      color: theme.accent,
    },
    statDotWide: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#4F8CFF',
    },
    wideStatTile: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.surfaceAlt,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.line,
      paddingVertical: compact ? spacing.xs + 3 : spacing.sm + 1,
      paddingHorizontal: spacing.md,
    },
    wideStatLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs + 2,
      flexShrink: 1,
    },
    divider: {
      width: '100%',
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.line,
      marginVertical: 2,
    },
    actions: {
      width: '100%',
      gap: compact ? spacing.xs + 2 : spacing.sm,
    },
    button: {
      backgroundColor: theme.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.line,
      paddingVertical: compact ? 12 : 14,
      alignItems: 'center',
      justifyContent: 'center',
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

function ActionButton({
  label,
  onPress,
  primary = false,
  styles,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.button, primary && styles.buttonPrimary]}
    >
      <Text style={[styles.buttonText, primary && styles.buttonTextPrimary]}>{label}</Text>
    </TouchableOpacity>
  );
}

function StatTile({
  label,
  value,
  dotColor,
  variant = 'default',
  styles,
}: {
  label: string;
  value: number;
  dotColor: string;
  variant?: 'default' | 'danger' | 'accent';
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View
      style={[
        styles.statTile,
        variant === 'danger' && styles.statTileHighlight,
        variant === 'accent' && styles.statTileAccent,
      ]}
    >
      <View style={[styles.statDot, { backgroundColor: dotColor }]} />
      <Text style={styles.statLabel} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75}>
        {label}
      </Text>
      <Text
        style={[
          styles.statValue,
          variant === 'danger' && styles.statValueHighlight,
          variant === 'accent' && styles.statValueAccent,
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.6}
      >
        {value}
      </Text>
    </View>
  );
}

export function GameOverScreen({ game, onRetryLevel, onHome }: GameOverScreenProps) {
  const theme = useTheme();
  const { height, width } = useWindowDimensions();
  const compact = height < 680 || width < 350;
  const styles = useMemo(() => createStyles(theme, compact), [theme, compact]);
  const isOutOfMoves = game.gameOverReason === 'outOfMoves';
  const isNewBest = game.score > 0 && game.score === game.bestScore;

  const entrance = useRef(new Animated.Value(0)).current;
  const titleScale = useRef(new Animated.Value(0.8)).current;
  const titleGlow = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const intro = Animated.parallel([
      Animated.timing(entrance, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(titleScale, {
        toValue: 1,
        friction: 5,
        tension: 140,
        useNativeDriver: true,
      }),
    ]);
    intro.start();
    return () => intro.stop();
  }, [entrance, titleScale]);

  useEffect(() => {
    if (!isOutOfMoves) {
      return;
    }
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(titleGlow, {
          toValue: 0.78,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(titleGlow, {
          toValue: 1,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [isOutOfMoves, titleGlow]);

  useInterstitialAd(true);

  const contentStyle = {
    opacity: entrance,
    transform: [
      {
        translateY: entrance.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        }),
      },
    ],
  };
  const titleAnimatedStyle = useMemo(
    () => ({
      transform: [{ scale: titleScale }],
      opacity: isOutOfMoves ? titleGlow : 1,
    }),
    [isOutOfMoves, titleGlow, titleScale],
  );

  return (
    <View style={styles.container}>
      <View style={styles.ambientTop} pointerEvents="none" />
      <View style={styles.ambientBottom} pointerEvents="none" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <Animated.View style={[styles.content, contentStyle]}>
          <View style={styles.iconRing}>
            <MaterialIcon
              name={isOutOfMoves ? 'timer-sand-empty' : 'close-circle-outline'}
              size={compact ? 28 : 34}
              color={theme.danger}
            />
          </View>

          <Animated.Text style={[styles.title, titleAnimatedStyle]}>
            {isOutOfMoves ? 'OUT OF MOVES!' : 'Game Over'}
          </Animated.Text>
          {isOutOfMoves ? (
            <Text style={styles.subtitle}>No moves remaining on this level</Text>
          ) : (
            <Text style={styles.subtitle}>No valid moves left on the board</Text>
          )}
          {isNewBest ? (
            <View style={styles.newBestPill}>
              <MaterialIcon name="star" size={14} color={theme.accent} />
              <Text style={styles.newBestText}>New Best Score!</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <View style={styles.row}>
              <StatTile
                label="MOVES USED"
                value={game.movesUsed}
                dotColor={isOutOfMoves ? theme.danger : theme.blockPalette[0]}
                variant={isOutOfMoves ? 'danger' : 'default'}
                styles={styles}
              />
              <StatTile
                label="TOTAL AVAILABLE MOVES"
                value={game.movesAllowed}
                dotColor={theme.blockPalette[0]}
                styles={styles}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <StatTile
                label="Final Score"
                value={game.score}
                dotColor={theme.accent}
                variant={isNewBest ? 'accent' : 'default'}
                styles={styles}
              />
              <StatTile
                label="Best Score"
                value={game.bestScore}
                dotColor={theme.success}
                styles={styles}
              />
            </View>

            <View style={styles.row}>
              <StatTile
                label="Highest Combo"
                value={game.highestCombo}
                dotColor="#B388FF"
                styles={styles}
              />
              <StatTile
                label="Level Reached"
                value={game.level}
                dotColor="#4DD0E1"
                styles={styles}
              />
            </View>

            <View style={styles.wideStatTile}>
              <View style={styles.wideStatLeft}>
                <View style={styles.statDotWide} />
                <Text style={styles.statLabel}>Lines Cleared</Text>
              </View>
              <Text style={styles.statValue}>{game.totalLinesCleared}</Text>
            </View>
          </View>

          <View style={styles.actions}>
            <ActionButton label="Retry Level" primary onPress={onRetryLevel} styles={styles} />
            <ActionButton label="Home" onPress={onHome} styles={styles} />
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
