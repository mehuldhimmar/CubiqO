import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { useTheme, type Palette, spacing } from '../theme';
import { BlockLogo } from '../components/BlockLogo';

interface SplashScreenProps {
  ready: boolean;
  onComplete: () => void;
}

const MIN_DISPLAY_MS = 2000;
const POST_READY_HOLD_MS = 250;

const createStyles = (theme: Palette, ringSize: number) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      overflow: 'hidden',
    },
    logoArea: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    glow: {
      position: 'absolute',
      width: Math.round(ringSize * 1.07),
      height: Math.round(ringSize * 1.07),
      borderRadius: Math.round(ringSize * 0.535),
      backgroundColor: theme.accent,
    },
    ring: {
      position: 'absolute',
      width: ringSize,
      height: ringSize,
      borderRadius: ringSize / 2,
      borderWidth: 2,
      borderColor: theme.accent,
    },
    subtitle: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textSecondary,
      letterSpacing: 6,
      marginTop: 22,
      textAlign: 'center',
    },
    dotsRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: theme.accent,
    },
  });

export function SplashScreen({ ready, onComplete }: SplashScreenProps) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const ringSize = Math.max(180, Math.min(280, Math.round(Math.min(width, height) * 0.68)));
  const logoGap = width < 350 ? 5 : 6;
  const maxLogoWidth = Math.min(width - spacing.lg * 2, 420);
  const logoBlockSize = Math.max(28, Math.min(44, Math.floor((maxLogoWidth - logoGap * 5) / 6)));
  const styles = useMemo(() => createStyles(theme, ringSize), [theme, ringSize]);

  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleTranslate = useRef(new Animated.Value(14)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.4)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const dotAnims = useRef([
    new Animated.Value(0.3),
    new Animated.Value(0.3),
    new Animated.Value(0.3),
  ]).current;
  const mountedAt = useRef(Date.now());
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const animationsDone = useRef(false);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  const tryComplete = () => {
    if (completeTimerRef.current) {
      return;
    }
    const elapsed = Date.now() - mountedAt.current;
    const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
    completeTimerRef.current = setTimeout(() => {
      onComplete();
    }, remaining + POST_READY_HOLD_MS);
  };

  useEffect(() => {
    const intro = Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        damping: 16,
        stiffness: 90,
        mass: 1,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(glowOpacity, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);
    intro.start(() => {
      animationsDone.current = true;
      if (readyRef.current) {
        tryComplete();
      }
    });

    const subAnim = Animated.parallel([
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 450,
        delay: 480,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(subtitleTranslate, {
        toValue: 0,
        duration: 650,
        delay: 480,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);
    subAnim.start();

    // Breathing ambient glow.
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    glowLoop.start();

    // Subtle pulsing loading dots.
    const dotLoops = dotAnims.map((anim, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 180),
          Animated.timing(anim, {
            toValue: 1,
            duration: 420,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.3,
            duration: 420,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.delay((2 - i) * 180),
        ]),
      ),
    );
    dotLoops.forEach(loop => loop.start());

    // Expanding ring "ping".
    const ringLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(ringOpacity, {
          toValue: 0.5,
          duration: 250,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(ringScale, {
          toValue: 1.15,
          duration: 1800,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(ringOpacity, {
          toValue: 0,
          duration: 350,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(ringScale, {
          toValue: 0.45,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    ringLoop.start();

    const killAfter = setTimeout(() => {
      animationsDone.current = true;
      if (readyRef.current) {
        tryComplete();
      }
    }, 4200);
    return () => {
      clearTimeout(killAfter);
      if (completeTimerRef.current) {
        clearTimeout(completeTimerRef.current);
      }
      intro.stop();
      subAnim.stop();
      glowLoop.stop();
      ringLoop.stop();
      dotLoops.forEach(loop => loop.stop());
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (ready && animationsDone.current) {
      tryComplete();
    }
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Reveal the JS animated splash with a soft fade over the identical dark
    // background so there is no white flash between the native and JS splash.
    const t = setTimeout(() => {
      BootSplash.hide({ fade: true });
    }, 250);
    return () => clearTimeout(t);
  }, []);

  const ringStyle = {
    opacity: ringOpacity,
    transform: [{ scale: ringScale }],
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoArea}>
        <Animated.View style={[styles.ring, ringStyle]} />

        <Animated.View
          style={[
            styles.glow,
            {
              opacity: glowOpacity.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.18],
              }),
              transform: [
                {
                  scale: glowPulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.92, 1.06],
                  }),
                },
              ],
            },
          ]}
        />

        <Animated.View
          style={{
            transform: [{ scale: logoScale }],
            opacity: logoOpacity,
          }}
        >
          <BlockLogo blockSize={logoBlockSize} gap={logoGap} animated />
        </Animated.View>

        <Animated.View style={{ opacity: subtitleOpacity, transform: [{ translateY: subtitleTranslate }] }}>
          <Text style={styles.subtitle}>BLOCK PUZZLE</Text>
          <View style={styles.dotsRow}>
            {dotAnims.map((anim, i) => (
              <Animated.View key={i} style={[styles.dot, { opacity: anim }]} />
            ))}
          </View>
        </Animated.View>
      </View>
    </View>
  );
}