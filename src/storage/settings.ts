import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from './keys';
import type { AppSettings } from '../engine';

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
  theme: 'dark',
};

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_SETTINGS;
    }
    const candidate = parsed as Partial<AppSettings>;
    return {
      soundEnabled:
        typeof candidate.soundEnabled === 'boolean'
          ? candidate.soundEnabled
          : DEFAULT_SETTINGS.soundEnabled,
      hapticsEnabled:
        typeof candidate.hapticsEnabled === 'boolean'
          ? candidate.hapticsEnabled
          : DEFAULT_SETTINGS.hapticsEnabled,
      theme:
        candidate.theme === 'light' || candidate.theme === 'dark'
          ? candidate.theme
          : DEFAULT_SETTINGS.theme,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  } catch {
    // Best-effort persistence.
  }
}