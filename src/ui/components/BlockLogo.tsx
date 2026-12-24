import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

interface BlockLogoProps {
  word?: string;
  blockSize?: number;
  gap?: number;
  animated?: boolean;
}

export function BlockLogo({ word = 'CubiqO', blockSize = 52, gap = 8, animated = false }: BlockLogoProps) {
  const letters = useMemo(() => word.split(''), [word]);

  const valuesRef = useRef<Animated.Value[] | null>(null);
  if (valuesRef.current === null || valuesRef.current.length !== letters.length) {
    valuesRef.current = letters.map(() => new Animated.Value(animated ? 0 : 1));
  }
  const values = valuesRef.current;

  useEffect(() => {
    if (!animated) {
      return;
    }
    Animated.stagger(
      120,
      values.map(value =>
        Animated.timing(value, {
          toValue: 1,
          duration: 520,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [animated, values, letters.length]);

  return (
    <View style={styles.row}>
      {letters.map((char, letterIndex) => {
        const backgroundColor = colors.blockPalette[letterIndex % colors.blockPalette.length];
        const progress = values[letterIndex];
        const blockStyle = {
          width: blockSize,
          height: blockSize,
          borderRadius: blockSize * 0.26,
          marginHorizontal: gap / 2,
          backgroundColor,
          alignItems: 'center' as const,
          justifyContent: 'center' as const,
        };
        return (
          <Animated.View
            key={`${char}-${letterIndex}`}
            style={[
              blockStyle,
              animated && {
                opacity: progress,
                transform: [
                  {
                    translateY: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-18, 0],
                    }),
                  },
                  { scale: progress },
                ],
              },
            ]}
          >
            <Text style={[styles.letter, { fontSize: blockSize * 0.58 }]}>{char}</Text>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  letter: {
    color: '#FFFFFF',
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },
});