import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';

interface NoInternetScreenProps {
  onRetry?: () => void;
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xl,
    },
    card: {
      width: '100%',
      maxWidth: 420,
      backgroundColor: theme.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: theme.surfaceAlt,
      padding: spacing.xl,
      alignItems: 'center',
    },
    title: {
      color: theme.textPrimary,
      ...typography.screenTitle,
      textAlign: 'center',
    },
    body: {
      marginTop: spacing.md,
      color: theme.textSecondary,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
    },
    hint: {
      marginTop: spacing.lg,
      color: theme.accent,
      ...typography.valueSmall,
      textAlign: 'center',
    },
    button: {
      marginTop: spacing.xl,
      alignSelf: 'stretch',
      backgroundColor: theme.accent,
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      alignItems: 'center',
    },
    buttonText: {
      color: theme.accentDark,
      ...typography.button,
    },
  });

export function NoInternetScreen({ onRetry }: NoInternetScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>No Internet</Text>
        <Text style={styles.body}>
          An internet connection is required to use CubiqO. Please check your connection and try again.
        </Text>
        <Text style={styles.hint}>Waiting for connection...</Text>
        {onRetry ? (
          <View
            accessibilityRole="button"
            style={styles.button}
            onTouchEnd={onRetry}
          >
            <Text style={styles.buttonText}>Retry</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
