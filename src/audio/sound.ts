import { Image, Platform } from 'react-native';
import Sound from 'react-native-sound';
import placeAsset from '../assets/sounds/place.mp3';
import clearAsset from '../assets/sounds/clear.mp3';
import gameOverAsset from '../assets/sounds/gameover.mp3';
import congratsAsset from '../assets/sounds/congratulations.mp3';

type SoundName = 'place' | 'clear' | 'gameover' | 'congratulations';

const IS_ANDROID = Platform.OS === 'android';

const ASSETS: Record<SoundName, number> = {
  place: placeAsset,
  clear: clearAsset,
  gameover: gameOverAsset,
  congratulations: congratsAsset,
};

class SoundManager {
  private loaded: Partial<Record<SoundName, Sound>> = {};

  private load(name: SoundName): void {
    if (this.loaded[name]) {
      return;
    }
    try {
      const onError = (error: Error | null): void => {
        if (!error) {
          this.loaded[name] = sound;
        }
      };
      let sound: Sound;
      if (IS_ANDROID) {
        sound = new Sound(name, Sound.MAIN_BUNDLE, onError);
      } else {
        const uri = Image.resolveAssetSource(ASSETS[name])?.uri ?? '';
        sound = new Sound(uri, onError);
      }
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
    this.load('place');
    this.play('place');
  }

  clear(): void {
    this.load('clear');
    this.play('clear');
  }

  gameOver(): void {
    this.load('gameover');
    this.play('gameover');
  }

  congratulations(): void {
    this.load('congratulations');
    this.play('congratulations');
  }
}

Sound.setCategory('Playback', false);

export const soundManager = new SoundManager();