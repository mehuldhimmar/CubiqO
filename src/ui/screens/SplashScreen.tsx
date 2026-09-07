import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { useTheme, type Palette } from '../theme';
import { BlockLogo } from '../components/BlockLogo';

interface SplashScreenProps {
  ready: boolean;
  onComplete: () => void;
}

const MIN_DISPLAY_MS = 2000;
const POST_READY_HOLD_MS = 250;

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    logoArea: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    glow: {
      position: 'absolute',
      width: 300,
      height: 300,
      borderRadius: 150,
      backgroundColor: theme.accent,
    },
    ring: {
      position: 'absolute',
      width: 280,
      height: 280,
      borderRadius: 140,
      borderWidth: 2,
      borderColor: theme.accent,
    },
    subtitle: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textSecondary,
      letterSpacing: 6,
      marginTop: 24,
      textAlign: 'center',
    },
  });

export function SplashScreen({ ready, onComplete }: SplashScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleTranslate = useRef(new Animated.Value(14)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.4)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const mountedAt = useRef(Date.now());

  const animationsDone = useRef(false);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  const tryComplete = () => {
    const elapsed = Date.now() - mountedAt.current;
    const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
    setTimeout(() => {
      onComplete();
    }, remaining + POST_READY_HOLD_MS);
  };

  useEffect(() => {
    Animated.parallel([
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
    ]).start(() => {
      animationsDone.current = true;
      if (readyRef.current) {
        tryComplete();
      }
    });

    Animated.timing(subtitleOpacity, {
      toValue: 1,
      duration: 450,
      delay: 480,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();

    Animated.timing(subtitleTranslate, {
      toValue: 0,
      duration: 650,
      delay: 480,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();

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
      glowLoop.stop();
      ringLoop.stop();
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
        <Animated.View
          style={[
            styles.ring,
            ringStyle,
          ]}
        />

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
          <BlockLogo blockSize={42} gap={6} animated />
        </Animated.View>

        <Animated.View style={{ opacity: subtitleOpacity, transform: [{ translateY: subtitleTranslate }] }}>
          <Text style={styles.subtitle}>BLOCK PUZZLE</Text>
        </Animated.View>
      </View>
    </View>
  );
}