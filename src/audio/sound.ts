// Dynamically require react-native-sound to guard against the case where the
// native module is unavailable (e.g. New Architecture + TurboModules not yet
// linked). The library's static class initialiser calls `RNSound.getDirectories()`
// at import time, which throws if the native module resolves to the error-proxy.
// A crashed import kills the entire JS bundle and produces a white screen before
// React even mounts.
let Sound: typeof import('react-native-sound') extends { default: infer T } ? T : never;
let soundAvailable = false;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require('react-native-sound');
  Sound = mod.default ?? mod;
  // Trigger MAIN_BUNDLE access (static initialiser) here so we catch it now.
  void Sound.MAIN_BUNDLE;
  soundAvailable = true;
} catch {
  // react-native-sound native module not available; audio will be silenced.
  soundAvailable = false;
}

type SoundInstance = InstanceType<typeof Sound>;
type SoundName = 'place' | 'clear' | 'gameover';

class SoundManager {
  private loaded: Partial<Record<SoundName, SoundInstance>> = {};
  private assets?: Record<SoundName, string>;

  private load(name: SoundName, asset: string): void {
    if (!soundAvailable || this.loaded[name]) {
      return;
    }
    try {
      const sound = new Sound(asset, Sound.MAIN_BUNDLE, (error: Error | null) => {
        if (error) {
          // Missing/incompatible asset: fail silently and never autoplay.
          return;
        }
        this.loaded[name] = sound;
      });
    } catch {
      // Graceful degradation — sound simply won't play.
    }
  }

  private play(name: SoundName, callback?: () => void): void {
    const sound = this.loaded[name];
    if (!sound) {
      callback?.();
      return;
    }
    try {
      sound.play(() => {
        callback?.();
      });
    } catch {
      callback?.();
    }
  }

  place(): void {
    if (!this.assets?.place) {
      return;
    }
    this.load('place', this.assets.place);
    this.play('place');
  }

  clear(): void {
    if (!this.assets?.clear) {
      return;
    }
    this.load('clear', this.assets.clear);
    this.play('clear');
  }

  gameOver(): void {
    if (!this.assets?.gameover) {
      return;
    }
    this.load('gameover', this.assets.gameover);
    this.play('gameover');
  }

  prepare(assets: Record<SoundName, string>): void {
    this.assets = assets;
  }
}

export const soundManager = new SoundManager();
