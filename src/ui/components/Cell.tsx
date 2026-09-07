import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';

interface CellProps {
  filled: boolean;
  color?: string;
  size: number;
}

export const Cell = memo(function CellImpl({ filled, color, size }: CellProps) {
  const theme = useTheme();
  const fill = filled ? color ?? theme.accent : theme.boardEmpty;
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
});

const styles = StyleSheet.create({
  cell: {
    margin: 1,
  },
});