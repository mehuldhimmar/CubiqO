import { BackHandler, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme, radius, spacing, typography } from '../theme';

interface ExitConfirmModalProps {
  visible: boolean;
  onCancel: () => void;
}

export function ExitConfirmModal({ visible, onCancel }: ExitConfirmModalProps) {
  const theme = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        {/* Ambient glow blobs */}
        <View style={[styles.glowTop, { backgroundColor: theme.danger }]} pointerEvents="none" />
        <View style={[styles.glowBottom, { backgroundColor: theme.accent }]} pointerEvents="none" />

        {/* Sheet */}
        <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          <ScrollView
            contentContainerStyle={styles.sheetContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* Icon */}
            <View
              style={[
                styles.iconRing,
                { backgroundColor: theme.danger + '1F', borderColor: theme.danger + '55' },
              ]}
            >
              <MaterialIcon name="logout-variant" size={28} color={theme.danger} />
            </View>

            {/* Title */}
            <Text style={[styles.title, { color: theme.danger }]}>Exit Game?</Text>

            {/* Body */}
            <Text style={[styles.body, { color: theme.textSecondary }]}>
              Your progress is saved. You can continue anytime.
            </Text>

            {/* Divider */}
            <View style={[styles.divider, { backgroundColor: theme.line }]} />

            {/* Buttons */}
            <View style={styles.actions}>
              <TouchableOpacity
                activeOpacity={0.82}
                accessibilityRole="button"
                accessibilityLabel="Stay in the app"
                onPress={onCancel}
                style={[
                  styles.button,
                  styles.buttonCancel,
                  { backgroundColor: theme.surfaceAlt, borderColor: theme.line },
                ]}
              >
                <Text style={[styles.buttonText, { color: theme.textPrimary }]}>Stay</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.82}
                accessibilityRole="button"
                accessibilityLabel="Exit the app"
                onPress={() => BackHandler.exitApp()}
                style={[styles.button, { backgroundColor: theme.danger }]}
              >
                <Text style={[styles.buttonText, styles.buttonTextExit]}>Exit</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    overflow: 'hidden',
  },
  glowTop: {
    position: 'absolute',
    top: -60,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.07,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -60,
    right: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.06,
  },
  sheet: {
    width: '100%',
    maxWidth: 340,
    maxHeight: '90%',
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sheetContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconRing: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.screenTitle,
    fontSize: 24,
    textAlign: 'center',
  },
  body: {
    ...typography.body,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: spacing.xs,
  },
  divider: {
    alignSelf: 'stretch',
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: spacing.sm,
  },
  button: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonCancel: {
    borderWidth: 1,
  },
  buttonText: {
    ...typography.button,
    fontSize: 16,
  },
  buttonTextExit: {
    color: '#fff',
  },
});
