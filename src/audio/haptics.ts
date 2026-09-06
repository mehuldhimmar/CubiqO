import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

const HAPTIC_TYPE = 'impactLight';

export function triggerHaptic(): void {
  try {
    ReactNativeHapticFeedback.trigger(HAPTIC_TYPE, {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    });
  } catch {
    // Haptics are best-effort and never block gameplay.
  }
}