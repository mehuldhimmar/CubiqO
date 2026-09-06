import { useEffect, useMemo } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

interface ConfettiProps {
  count?: number;
}

interface Particle {
  progress: Animated.Value;
  left: string;
  width: number;
  height: number;
  color: string;
  fallDuration: number;
  delay: number;
  drift: number;
  rotation: Animated.AnimatedInterpolation<string>;
}

const FALL_DISTANCE = 1100;

export function Confetti({ count = 52 }: ConfettiProps) {
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: count }, (_, index) => {
      const progress = new Animated.Value(0);
      const width = 5 + Math.random() * 7;
      const rotationEnd = 360 * (Math.random() * 2 - 1);
      return {
        progress,
        left: `${Math.random() * 100}%`,
        width,
        height: width * (1.4 + Math.random() * 1.2),
        color: colors.blockPalette[index % colors.blockPalette.length],
        fallDuration: 2200 + Math.random() * 2400,
        delay: Math.random() * 800,
        drift: (index % 2 === 0 ? 1 : -1) * (10 + Math.random() * 45),
        rotation: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [`0deg`, `${rotationEnd}deg`],
        }),
      };
    });
  }, [count]);

  useEffect(() => {
    const animations = particles.map(particle =>
      Animated.timing(particle.progress, {
        toValue: 1,
        duration: particle.fallDuration,
        delay: particle.delay,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    );
    Animated.parallel(animations).start();
  }, [particles]);

  return (
    <View pointerEvents="none" style={styles.overlay}>
      {particles.map((particle, index) => {
        const translateY = particle.progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, FALL_DISTANCE + particle.height],
        });
        const translateX = particle.progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, particle.drift],
          extrapolate: 'clamp',
        });
        const opacity = particle.progress.interpolate({
          inputRange: [0, 0.06, 0.7, 1],
          outputRange: [0, 1, 1, 0],
        });
        const animatedStyle = {
          opacity,
          transform: [
            { translateY },
            { translateX },
            { rotate: particle.rotation },
          ],
        };
        const particleStyle = {
          position: 'absolute' as const,
          left: particle.left,
          top: 0,
          width: particle.width,
          height: particle.height,
          backgroundColor: particle.color,
          borderRadius: particle.width / 5,
        };
        return (
          <Animated.View key={index} style={[particleStyle, animatedStyle]} />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
});