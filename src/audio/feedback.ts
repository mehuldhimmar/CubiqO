import { soundManager } from './sound';
import { triggerHaptic } from './haptics';

export interface FeedbackSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

class FeedbackManager {
  private settings: FeedbackSettings = {
    soundEnabled: true,
    hapticsEnabled: true,
  };

  update(settings: FeedbackSettings): void {
    this.settings = settings;
  }

  private haptic(): void {
    if (this.settings.hapticsEnabled) {
      triggerHaptic();
    }
  }

  place(): void {
    if (this.settings.soundEnabled) {
      soundManager.place();
    }
    this.haptic();
  }

  lineClear(): void {
    if (this.settings.soundEnabled) {
      soundManager.clear();
    }
    this.haptic();
  }

  levelUp(): void {
    if (this.settings.soundEnabled) {
      soundManager.congratulations();
    }
    this.haptic();
  }

  gameOver(): void {
    if (this.settings.soundEnabled) {
      soundManager.gameOver();
    }
    this.haptic();
  }
}

export const feedbackManager = new FeedbackManager();