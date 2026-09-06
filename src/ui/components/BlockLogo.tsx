import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

interface BlockLogoProps {
  word?: string;
  blockSize?: number;
  gap?: number;
}

export function BlockLogo({ word = 'CubiqO', blockSize = 52, gap = 8 }: BlockLogoProps) {
  const letters = word.split('');

  return (
    <View style={styles.row}>
      {letters.map((char, letterIndex) => {
        const backgroundColor = colors.blockPalette[letterIndex % colors.blockPalette.length];
        const blockStyle = {
          width: blockSize,
          height: blockSize,
          borderRadius: blockSize * 0.26,
          marginHorizontal: gap / 2,
          backgroundColor,
        };
        return (
          <View key={`${char}-${letterIndex}`} style={blockStyle}>
            <Text style={[styles.letter, { fontSize: blockSize * 0.58 }]}>{char}</Text>
          </View>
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
    textAlignVertical: 'center',
    flex: 1,
  },
});