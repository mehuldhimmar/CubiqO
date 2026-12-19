import { BackHandler, Modal, StyleSheet, Text, View } from 'react-native';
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

          {/* Icon */}
          <View style={[styles.iconRing, { backgroundColor: theme.danger + '22', borderColor: theme.danger + '44' }]}>
            <Text style={styles.iconEmoji}>🚪</Text>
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
            <View
              accessibilityRole="button"
              accessibilityLabel="Exit the app"
              onTouchEnd={() => BackHandler.exitApp()}
              style={[styles.button, styles.buttonExit, { backgroundColor: theme.danger }]}
            >
              <Text style={[styles.buttonText, styles.buttonTextExit]}>Exit</Text>
            </View>

            <View
              accessibilityRole="button"
              accessibilityLabel="Stay in the app"
              onTouchEnd={onCancel}
              style={[styles.button, styles.buttonCancel, { backgroundColor: theme.surface, borderColor: theme.line }]}
            >
              <Text style={[styles.buttonText, { color: theme.textPrimary }]}>Stay</Text>
            </View>
          </View>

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
    paddingHorizontal: spacing.lg,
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
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  iconEmoji: {
    fontSize: 28,
  },
  title: {
    ...typography.screenTitle,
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
    marginVertical: spacing.sm,
  },
  actions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
  },
  button: {
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  buttonExit: {
    // backgroundColor set inline via theme.danger
  },
  buttonCancel: {
    borderWidth: 1,
  },
  buttonText: {
    ...typography.button,
  },
  buttonTextExit: {
    color: '#fff',
  },
});
