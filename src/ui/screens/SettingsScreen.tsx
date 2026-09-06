import { StyleSheet, Switch, Text, View } from 'react-native';
import type { AppSettings } from '../../engine';
import { colors, radius, spacing } from '../theme';

interface SettingsScreenProps {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  onBack: () => void;
}

function SettingRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.accent }} />
    </View>
  );
}

export function SettingsScreen({ settings, updateSettings, onBack }: SettingsScreenProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.card}>
        <SettingRow
          label="Sound"
          value={settings.soundEnabled}
          onChange={value => updateSettings({ soundEnabled: value })}
        />
        <View style={styles.divider} />
        <SettingRow
          label="Haptic Feedback"
          value={settings.hapticsEnabled}
          onChange={value => updateSettings({ hapticsEnabled: value })}
        />
      </View>

      <View accessibilityRole="button" onTouchEnd={onBack} style={styles.backButton}>
        <Text style={styles.backText}>Back</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
    marginVertical: spacing.sm,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '600',
  },
  backButton: {
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  backText: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
});