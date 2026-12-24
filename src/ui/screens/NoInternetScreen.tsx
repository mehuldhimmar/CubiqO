import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';

interface NoInternetScreenProps {
  onRetry?: () => void;
}

const createStyles = (theme: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      overflow: 'hidden',
    },
    glowTop: {
      position: 'absolute',
      top: -120,
      left: -100,
      width: 260,
      height: 260,
      borderRadius: 130,
      backgroundColor: theme.danger,
      opacity: 0.07,
    },
    glowBottom: {
      position: 'absolute',
      bottom: -120,
      right: -100,
      width: 260,
      height: 260,
      borderRadius: 130,
      backgroundColor: theme.accent,
      opacity: 0.06,
    },
    scrollContent: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.lg,
    },
    card: {
      width: '100%',
      maxWidth: 400,
      backgroundColor: theme.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: theme.line,
      padding: spacing.lg,
      alignItems: 'center',
    },
    iconRing: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: theme.danger + '1F',
      borderWidth: 1.5,
      borderColor: theme.danger + '55',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    title: {
      color: theme.textPrimary,
      ...typography.screenTitle,
      fontSize: 26,
      textAlign: 'center',
    },
    body: {
      marginTop: spacing.sm + 2,
      color: theme.textSecondary,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
    },
    hintPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: 6,
      borderRadius: radius.pill,
      backgroundColor: theme.accent + '1A',
      borderWidth: 1,
      borderColor: theme.accent + '55',
    },
    hint: {
      color: theme.accent,
      ...typography.badge,
      textAlign: 'center',
    },
    button: {
      marginTop: spacing.lg,
      alignSelf: 'stretch',
      backgroundColor: theme.accent,
      borderRadius: radius.md,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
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
      <View style={styles.glowTop} pointerEvents="none" />
      <View style={styles.glowBottom} pointerEvents="none" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.card}>
          <View style={styles.iconRing}>
            <MaterialIcon name="wifi-off" size={32} color={theme.danger} />
          </View>
          <Text style={styles.title}>No Internet</Text>
          <Text style={styles.body}>
            An internet connection is required to use CubiqO. Please check your connection and try again.
          </Text>
          <View style={styles.hintPill}>
            <MaterialIcon name="progress-clock" size={16} color={theme.accent} />
            <Text style={styles.hint}>Waiting for connection...</Text>
          </View>
          {onRetry ? (
            <TouchableOpacity
              activeOpacity={0.82}
              accessibilityRole="button"
              style={styles.button}
              onPress={onRetry}
            >
              <Text style={styles.buttonText}>Retry</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
