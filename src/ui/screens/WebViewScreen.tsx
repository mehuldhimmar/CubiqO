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
        <View style={styles.backButton} />
      </View>

      {/* WebView */}
      <WebView
        source={{ uri: url }}
        style={[styles.webview, { backgroundColor: palette.background }]}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        showsVerticalScrollIndicator={false}
        originWhitelist={['https://*']}
        scalesPageToFit={false}
      />

      {/* Loading overlay */}
      {loading && (
        <View
          style={[styles.loadingOverlay, { backgroundColor: palette.background }]}
          pointerEvents="none"
        >
          <ActivityIndicator size="large" color={palette.accent} />
        </View>
      )}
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...typography.body,
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
  },
  webview: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
