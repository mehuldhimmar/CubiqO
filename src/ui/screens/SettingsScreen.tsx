import { Linking, Platform, ScrollView, Share, StyleSheet, Switch, Text, View } from 'react-native';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import type { AppSettings, ThemePreference } from '../../engine';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';

const APP_STORE_URL = 'itms-apps://itunes.apple.com/app/id0000000000';
const PLAY_STORE_URL = 'market://details?id=com.cubiqo';
const PRIVACY_URL = 'https://cubiqo.app/privacy';
const TERMS_URL = 'https://cubiqo.app/terms';

interface SettingsScreenProps {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  onBack: () => void;
}

// ── Icon row for tap actions ────────────────────────────────────────────────

function IconAction({
  icon,
  label,
  color,
  onPress,
  palette,
}: {
  icon: string;
  label: string;
  color: string;
  onPress: () => void;
  palette: Palette;
}) {
  return (
    <View
      accessibilityRole="button"
      onTouchEnd={onPress}
      style={[styles.row, styles.rowTouchable]}
    >
      <View style={styles.rowLeft}>
        <View style={[styles.iconBadge, { backgroundColor: color + '22' }]}>
          <MaterialIcon name={icon} size={20} color={color} />
        </View>
        <Text style={[styles.label, { color: palette.textPrimary }]}>{label}</Text>
      </View>
      <MaterialIcon name="chevron-right" size={22} color={palette.textSecondary} />
    </View>
  );
}

// ── Switch row ─────────────────────────────────────────────────────────────

function ToggleRow({
  icon,
  label,
  value,
  color,
  onChange,
  palette,
}: {
  icon: string;
  label: string;
  value: boolean;
  color: string;
  onChange: (v: boolean) => void;
  palette: Palette;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <View style={[styles.iconBadge, { backgroundColor: color + '22' }]}>
          <MaterialIcon name={icon} size={20} color={color} />
        </View>
        <Text style={[styles.label, { color: palette.textPrimary }]}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: palette.surfaceAlt, true: color }}
        thumbColor={value ? '#fff' : palette.textSecondary}
      />
    </View>
  );
}

// ── Section heading ────────────────────────────────────────────────────────

function SectionHeader({ title, palette }: { title: string; palette: Palette }) {
  return <Text style={[styles.sectionTitle, { color: palette.textSecondary }]}>{title}</Text>;
}

// ── Card wrapper ───────────────────────────────────────────────────────────

function Card({
  children,
  palette,
}: {
  children: React.ReactNode;
  palette: Palette;
}) {
  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.surfaceAlt }]}>
      {children}
    </View>
  );
}

// ── Theme preview pill ─────────────────────────────────────────────────────

function ThemeOption({
  label,
  value,
  current,
  palette,
  onSelect,
}: {
  label: string;
  value: ThemePreference;
  current: ThemePreference;
  palette: Palette;
  onSelect: (v: ThemePreference) => void;
}) {
  const selected = value === current;
  return (
    <View
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onTouchEnd={() => onSelect(value)}
      style={[
        styles.themeOption,
        selected ? styles.themeOptionSelected : styles.themeOptionUnselected,
      ]}
    >
      <MaterialIcon
        name={value === 'dark' ? 'weather-night' : 'weather-sunny'}
        size={18}
        color={selected ? '#1A1400' : palette.textSecondary}
      />
      <Text
        style={[styles.themeOptionLabel, selected ? styles.themeOptionLabelSelected : undefined]}
      >
        {label}
      </Text>
    </View>
  );
}

// ── Main screen ────────────────────────────────────────────────────────────

export function SettingsScreen({ settings, updateSettings, onBack }: SettingsScreenProps) {
  const theme = useTheme();
  const palette = theme;

  const shareApp = () => {
    Share.share({
      message: 'Check out CubiqO — a super addictive block puzzle game! 🧩',
      title: 'CubiqO',
    }).catch(() => {});
  };

  const rateUs = () => {
    const url = Platform.select({ ios: APP_STORE_URL, default: PLAY_STORE_URL })!;
    Linking.openURL(url).catch(() => {});
  };

  const openPrivacy = () => Linking.openURL(PRIVACY_URL).catch(() => {});
  const openTerms = () => Linking.openURL(TERMS_URL).catch(() => {});

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.glowTop} pointerEvents="none" />
      <View style={styles.glowBottom} pointerEvents="none" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View
            accessibilityRole="button"
            onTouchEnd={onBack}
            style={[styles.iconButton, { backgroundColor: palette.surface, borderColor: palette.surfaceAlt }]}
          >
            <MaterialIcon name="arrow-left" size={22} color={palette.textPrimary} />
          </View>
          <Text style={[styles.title, { color: palette.textPrimary }]}>Settings</Text>
          <View style={styles.iconButtonPlaceholder} />
        </View>

        {/* Preferences */}
        <SectionHeader title="Preferences" palette={palette} />
        <Card palette={palette}>
          <ToggleRow
            icon="volume-high"
            label="Sound Effects"
            value={settings.soundEnabled}
            color={palette.accent}
            onChange={v => updateSettings({ soundEnabled: v })}
            palette={palette}
          />
          <View style={[styles.divider, { backgroundColor: palette.line }]} />
          <ToggleRow
            icon="vibrate"
            label="Haptic Feedback"
            value={settings.hapticsEnabled}
            color={palette.success}
            onChange={v => updateSettings({ hapticsEnabled: v })}
            palette={palette}
          />
        </Card>

        {/* Theme */}
        <SectionHeader title="Appearance" palette={palette} />
        <Card palette={palette}>
          <View style={styles.themeRow}>
            <View style={styles.rowLeft}>
              <View style={styles.themeBadge}>
                <MaterialIcon name="palette" size={20} color="#B388FF" />
              </View>
              <Text style={[styles.label, { color: palette.textPrimary }]}>Theme</Text>
            </View>
          </View>
          <View style={styles.themeOptions}>
            <ThemeOption
              label="Dark"
              value="dark"
              current={settings.theme}
              onSelect={v => updateSettings({ theme: v })}
              palette={palette}
            />
            <ThemeOption
              label="Light"
              value="light"
              current={settings.theme}
              onSelect={v => updateSettings({ theme: v })}
              palette={palette}
            />
          </View>
        </Card>

        {/* Share & Rate */}
        <SectionHeader title="Support" palette={palette} />
        <Card palette={palette}>
          <IconAction
            icon="share-variant"
            label="Share with Friends"
            color={palette.success}
            onPress={shareApp}
            palette={palette}
          />
          <View style={[styles.divider, { backgroundColor: palette.line }]} />
          <IconAction
            icon="star"
            label="Rate Us"
            color="#FFC94D"
            onPress={rateUs}
            palette={palette}
          />
        </Card>

        {/* Legal */}
        <SectionHeader title="Legal" palette={palette} />
        <Card palette={palette}>
          <IconAction
            icon="shield-lock"
            label="Privacy Policy"
            color={palette.textSecondary}
            onPress={openPrivacy}
            palette={palette}
          />
          <View style={[styles.divider, { backgroundColor: palette.line }]} />
          <IconAction
            icon="file-document"
            label="Terms &amp; Conditions"
            color={palette.textSecondary}
            onPress={openTerms}
            palette={palette}
          />
        </Card>

        {/* Footer */}
        <Text style={[styles.version, { color: palette.textSecondary }]}>
          CubiqO v0.1.0
        </Text>
      </ScrollView>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  glowTop: {
    position: 'absolute',
    top: -120,
    left: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#FFB020',
    opacity: 0.07,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -120,
    right: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#57D9A3',
    opacity: 0.06,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPlaceholder: {
    width: 44,
    height: 44,
  },
  title: {
    ...typography.screenTitle,
  },
  sectionTitle: {
    ...typography.microLabel,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.xs,
  },
  rowTouchable: {
    marginHorizontal: -spacing.xs,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(179, 136, 255, 0.16)',
  },
  label: {
    ...typography.body,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: spacing.xs,
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  themeOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.xs,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  themeOptionSelected: {
    backgroundColor: '#FFB020',
    borderColor: '#FFB020',
  },
  themeOptionUnselected: {
    backgroundColor: 'rgba(148, 163, 184, 0.16)',
    borderColor: 'rgba(148, 163, 184, 0.28)',
  },
  themeOptionLabel: {
    ...typography.body,
    fontWeight: '700',
  },
  themeOptionLabelSelected: {
    color: '#1A1400',
  },
  version: {
    ...typography.microLabel,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
