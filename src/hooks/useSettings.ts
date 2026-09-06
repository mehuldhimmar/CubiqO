import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppSettings } from '../engine';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../storage/settings';
import { feedbackManager } from '../audio/feedback';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const settingsRef = useRef<AppSettings>(settings);

  useEffect(() => {
    let mounted = true;
    loadSettings().then(next => {
      if (!mounted) {
        return;
      }
      settingsRef.current = next;
      feedbackManager.update(next);
      setSettings(next);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const update = useCallback((patch: Partial<AppSettings>) => {
    const next: AppSettings = { ...settingsRef.current, ...patch };
    settingsRef.current = next;
    feedbackManager.update(next);
    saveSettings(next).catch(() => {});
    setSettings(next);
  }, []);

  return { settings, updateSettings: update };
}