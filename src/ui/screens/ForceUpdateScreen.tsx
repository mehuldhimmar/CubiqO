import { useMemo } from 'react';
import {
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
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
      overflow: 'hidden',
    },
    glowTop: {
      position: 'absolute',
      top: -120,
      left: -100,
      width: 260,
      height: 260,
      borderRadius: 130,
      backgroundColor: theme.accent,
      opacity: 0.08,
    },
    glowBottom: {
      position: 'absolute',
      bottom: -120,
      right: -100,
      width: 260,
      height: 260,
      borderRadius: 130,
      backgroundColor: theme.success,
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
      backgroundColor: theme.accent + '22',
      borderWidth: 1.5,
      borderColor: theme.accent + '66',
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
    versionPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: 6,
      borderRadius: radius.pill,
      backgroundColor: theme.success + '1A',
      borderWidth: 1,
      borderColor: theme.success + '55',
    },
    version: {
      color: theme.success,
      ...typography.badge,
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

export function ForceUpdateScreen({ latestVersionName, storeUrl }: ForceUpdateScreenProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const storeButtonLabel = Platform.select({
    ios: 'Update on App Store',
    default: 'Update on Play Store',
  });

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
            <MaterialIcon name="rocket-launch-outline" size={32} color={theme.accent} />
          </View>
          <Text style={styles.title}>Update Required</Text>
          <Text style={styles.body}>
            A newer version of CubiqO is available. Please update to continue playing.
          </Text>
          {latestVersionName ? (
            <View style={styles.versionPill}>
              <MaterialIcon name="tag-outline" size={15} color={theme.success} />
              <Text style={styles.version}>Latest version: {latestVersionName}</Text>
            </View>
          ) : null}
          <TouchableOpacity
            activeOpacity={0.82}
            accessibilityRole="button"
            style={styles.button}
            onPress={() => {
              Linking.openURL(storeUrl).catch(() => {});
            }}
          >
            <Text style={styles.buttonText}>{storeButtonLabel}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
