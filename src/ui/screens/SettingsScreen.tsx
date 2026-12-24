import {
  Linking,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { getVersion } from 'react-native-device-info';
import type { AppSettings, ThemePreference } from '../../engine';
import { useTheme, type Palette, radius, spacing, typography } from '../theme';
import type { WebViewPage } from './WebViewScreen';

const APP_STORE_URL = 'itms-apps://itunes.apple.com/app/id0000000000';
const PLAY_STORE_URL = 'market://details?id=com.cubiqo';

function getAppVersion(): string {
  try {
    return getVersion() || '2.0';
  } catch {
    return '2.0';
  }
}

interface SettingsScreenProps {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  onBack: () => void;
  onOpenWebView: (page: WebViewPage) => void;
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
    <TouchableOpacity
      activeOpacity={0.72}
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.row, styles.rowTouchable]}
    >
      <View style={styles.rowLeft}>
        <View style={[styles.iconBadge, { backgroundColor: color + '22' }]}>
          <MaterialIcon name={icon} size={20} color={color} />
        </View>
        <Text style={[styles.label, { color: palette.textPrimary }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <MaterialIcon name="chevron-right" size={22} color={palette.textSecondary} />
    </TouchableOpacity>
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
        <Text style={[styles.label, { color: palette.textPrimary }]} numberOfLines={1}>
          {label}
        </Text>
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
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.line }]}>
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
    <TouchableOpacity
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => onSelect(value)}
      style={[
        styles.themeOption,
        selected
          ? { backgroundColor: palette.accent, borderColor: palette.accent }
          : { backgroundColor: palette.surfaceAlt, borderColor: palette.line },
      ]}
    >
      <MaterialIcon
        name={value === 'dark' ? 'weather-night' : 'weather-sunny'}
        size={18}
        color={selected ? palette.accentDark : palette.textSecondary}
      />
      <Text
        style={[
          styles.themeOptionLabel,
          { color: selected ? palette.accentDark : palette.textPrimary },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ── Main screen ────────────────────────────────────────────────────────────

export function SettingsScreen({ settings, updateSettings, onBack, onOpenWebView }: SettingsScreenProps) {
  const palette = useTheme();
  const appVersion = getAppVersion();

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

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={[styles.glowTop, { backgroundColor: palette.accent }]} pointerEvents="none" />
      <View style={[styles.glowBottom, { backgroundColor: palette.success }]} pointerEvents="none" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={onBack}
              style={[
                styles.iconButton,
                { backgroundColor: palette.surface, borderColor: palette.line },
              ]}
            >
              <MaterialIcon name="arrow-left" size={22} color={palette.textPrimary} />
            </TouchableOpacity>
            <Text style={[styles.title, { color: palette.textPrimary }]} numberOfLines={1}>
              Settings
            </Text>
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
              onPress={() => onOpenWebView('privacy')}
              palette={palette}
            />
            <View style={[styles.divider, { backgroundColor: palette.line }]} />
            <IconAction
              icon="file-document"
              label="Terms & Conditions"
              color={palette.textSecondary}
              onPress={() => onOpenWebView('terms')}
              palette={palette}
            />
          </Card>

          {/* Footer */}
          <Text style={[styles.version, { color: palette.textSecondary }]}>
            CubiqO v{appVersion}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  inner: {
    width: '100%',
    maxWidth: 520,
  },
  glowTop: {
    position: 'absolute',
    top: -120,
    left: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.07,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -120,
    right: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.06,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconButtonPlaceholder: {
    width: 44,
    height: 44,
    flexShrink: 0,
  },
  title: {
    ...typography.screenTitle,
    flex: 1,
    textAlign: 'center',
    fontSize: 24,
  },
  sectionTitle: {
    ...typography.microLabel,
    marginTop: spacing.lg,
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
    gap: spacing.sm,
  },
  rowTouchable: {
    marginHorizontal: -spacing.xs,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
    minWidth: 0,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  themeBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(179, 136, 255, 0.16)',
    flexShrink: 0,
  },
  label: {
    ...typography.body,
    flexShrink: 1,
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
  themeOptionLabel: {
    ...typography.body,
    fontWeight: '700',
  },
  version: {
    ...typography.microLabel,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
