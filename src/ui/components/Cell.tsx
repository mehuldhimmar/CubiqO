import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';

interface CellProps {
  filled: boolean;
  color?: string;
  size: number;
}

export function Cell({ filled, color, size }: CellProps) {
  const fill = filled ? color ?? colors.accent : colors.boardEmpty;
  return (
    <View
      style={[
        styles.cell,
        {
          width: size,
          height: size,
          borderRadius: Math.max(2, size * 0.18),
          backgroundColor: fill,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  cell: {
    margin: 1,
  },
});