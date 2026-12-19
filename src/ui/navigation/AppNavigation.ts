export type Screen =
  | 'loading'
  | 'home'
  | 'game'
  | 'levelComplete'
  | 'milestone'
  | 'gameOver'
  | 'settings'
  | 'webview';

export function isAllowedFrom(screen: Screen, target: Screen): boolean {
  switch (screen) {
    case 'loading':
      return target === 'home';
    case 'home':
      return target === 'game' || target === 'settings';
    case 'game':
      return target === 'home' || target === 'gameOver' || target === 'levelComplete' || target === 'milestone';
    case 'levelComplete':
      return target === 'game' || target === 'home' || target === 'milestone';
    case 'milestone':
      return target === 'game' || target === 'home';
    case 'gameOver':
      return target === 'home' || target === 'game';
    case 'settings':
      return target === 'home' || target === 'webview';
    case 'webview':
      return target === 'settings';
    default:
      return false;
  }
}