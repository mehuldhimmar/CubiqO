import { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme, radius, spacing, typography } from '../theme';

export type WebViewPage = 'privacy' | 'terms';

interface WebViewScreenProps {
  page: WebViewPage;
  onBack: () => void;
}

const PAGE_CONFIG: Record<WebViewPage, { title: string; url: string }> = {
  privacy: {
    title: 'Privacy Policy',
    url: 'https://mehuldhimmar.github.io/CubiqO/PrivacyPolicy.html',
  },
  terms: {
    title: 'Terms & Conditions',
    url: 'https://mehuldhimmar.github.io/CubiqO/Terms.html',
  },
};

export function WebViewScreen({ page, onBack }: WebViewScreenProps) {
  const palette = useTheme();
  const { title, url } = PAGE_CONFIG[page];
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const handleRetry = () => {
    setHasError(false);
    setLoading(true);
    setReloadKey(k => k + 1);
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: palette.surface, borderBottomColor: palette.line },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onBack}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.backButton,
            { backgroundColor: palette.surfaceAlt, borderColor: palette.line },
          ]}
        >
          <MaterialIcon name="arrow-left" size={20} color={palette.textPrimary} />
        </TouchableOpacity>

        <Text
          style={[styles.headerTitle, { color: palette.textPrimary }]}
          numberOfLines={1}
        >
          {title}
        </Text>

        {/* Spacer to keep title perfectly centred */}
        <View style={styles.backButtonSpacer} />
      </View>

      {/* Content */}
      <View style={styles.body}>
        <WebView
          key={reloadKey}
          source={{ uri: url }}
          style={[styles.webview, { backgroundColor: palette.background }]}
          onLoadStart={() => {
            setHasError(false);
            setLoading(true);
          }}
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setHasError(true);
          }}
          onHttpError={() => {
            setLoading(false);
            setHasError(true);
          }}
          showsVerticalScrollIndicator={false}
          originWhitelist={['https://*']}
          scalesPageToFit={false}
        />

        {/* Error fallback */}
        {hasError && (
          <View style={[styles.overlay, { backgroundColor: palette.background }]}>
            <View
              style={[
                styles.errorIconRing,
                { backgroundColor: palette.danger + '1F', borderColor: palette.danger + '55' },
              ]}
            >
              <MaterialIcon name="cloud-off-outline" size={28} color={palette.danger} />
            </View>
            <Text style={[styles.errorTitle, { color: palette.textPrimary }]}>
              Couldn’t load page
            </Text>
            <Text style={[styles.errorBody, { color: palette.textSecondary }]}>
              Please check your connection and try again.
            </Text>
            <TouchableOpacity
              activeOpacity={0.82}
              accessibilityRole="button"
              onPress={handleRetry}
              style={[styles.retryButton, { backgroundColor: palette.accent }]}
            >
              <Text style={[styles.retryButtonText, { color: palette.accentDark }]}>
                Retry
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Loading overlay */}
        {loading && !hasError && (
          <View
            style={[styles.overlay, { backgroundColor: palette.background }]}
            pointerEvents="none"
          >
            <ActivityIndicator size="large" color={palette.accent} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  backButtonSpacer: {
    width: 40,
    height: 40,
    flexShrink: 0,
  },
  headerTitle: {
    ...typography.body,
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
  },
  body: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  errorIconRing: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  errorTitle: {
    ...typography.value,
    textAlign: 'center',
  },
  errorBody: {
    ...typography.body,
    textAlign: 'center',
    marginTop: spacing.xs,
    maxWidth: 280,
  },
  retryButton: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.md,
  },
  retryButtonText: {
    ...typography.button,
  },
});
