import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { useTheme, type Palette } from '../theme';
import { BlockLogo } from '../components/BlockLogo';

interface SplashScreenProps {
  ready: boolean;
  onComplete: () => void;
}

const MIN_DISPLAY_MS = 1200;
const POST_READY_HOLD_MS = 200;

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoArea: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    glow: {
      position: 'absolute',
      width: 320,
      height: 320,
      borderRadius: 160,
      backgroundColor: theme.accent,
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
  const glowOpacity = useRef(new Animated.Value(0)).current;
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
        damping: 14,
        stiffness: 120,
        mass: 0.8,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 250,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(glowOpacity, {
        toValue: 1,
        duration: 600,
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
      duration: 350,
      delay: 300,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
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

  return (
    <View style={styles.container}>
      <View style={styles.logoArea}>
        <Animated.View
          style={[
            styles.glow,
            {
              opacity: glowOpacity.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.18],
              }),
            },
          ]}
        />

        <Animated.View
          style={{
            transform: [{ scale: logoScale }],
            opacity: logoOpacity,
          }}
        >
          <BlockLogo blockSize={60} gap={10} />
        </Animated.View>

        <Animated.View style={{ opacity: subtitleOpacity }}>
          <Text style={styles.subtitle}>BLOCK PUZZLE</Text>
        </Animated.View>
      </View>
    </View>
  );
}