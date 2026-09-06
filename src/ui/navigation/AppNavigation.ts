export type Screen =
  | 'loading'
  | 'home'
  | 'game'
  | 'levelComplete'
  | 'gameOver'
  | 'settings';

export function isAllowedFrom(screen: Screen, target: Screen): boolean {
  switch (screen) {
    case 'loading':
      return target === 'home';
    case 'home':
      return target === 'game' || target === 'settings';
    case 'game':
      return target === 'home' || target === 'gameOver' || target === 'levelComplete';
    case 'levelComplete':
      return target === 'game' || target === 'home';
    case 'gameOver':
      return target === 'home' || target === 'game';
    case 'settings':
      return target === 'home';
    default:
      return false;
  }
}