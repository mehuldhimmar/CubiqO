import { useMemo } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';

interface ForceUpdateScreenProps {
  latestVersionName: string;
  storeUrl: string;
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
    version: {
      marginTop: spacing.sm,
      color: theme.accent,
      ...typography.valueSmall,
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

export function ForceUpdateScreen({ latestVersionName, storeUrl }: ForceUpdateScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Update Required</Text>
        <Text style={styles.body}>
          A newer version of CubiqO is available. Please update to continue playing.
        </Text>
        {latestVersionName ? <Text style={styles.version}>Latest version: {latestVersionName}</Text> : null}
        <View
          accessibilityRole="button"
          style={styles.button}
          onTouchEnd={() => {
            Linking.openURL(storeUrl).catch(() => {});
          }}
        >
          <Text style={styles.buttonText}>Update on Play Store</Text>
        </View>
      </View>
    </View>
  );
}
