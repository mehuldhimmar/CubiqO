export const colors = {
  background: '#0F1220',
  surface: '#1A1E33',
  surfaceAlt: '#212642',
  boardEmpty: '#262B45',
  line: '#313A63',
  textPrimary: '#F4F6FF',
  textSecondary: '#9AA3C7',
  accent: '#FFB020',
  danger: '#FF6B6B',
  success: '#57D9A3',
  blockPalette: ['#4F8CFF', '#FF6B6B', '#57D9A3', '#B388FF', '#FFC94D', '#4DD0E1'],
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export const typography = {
  screenTitle: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 14, fontWeight: '700', letterSpacing: 5, textTransform: 'uppercase' },
  badge: { fontSize: 13, fontWeight: '700' },
  label: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2 },
  microLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  body: { fontSize: 15, fontWeight: '600' },
  button: { fontSize: 17, fontWeight: '800', letterSpacing: 0.5 },
  valueLarge: { fontSize: 30, fontWeight: '800' },
  value: { fontSize: 20, fontWeight: '700' },
  valueSmall: { fontSize: 18, fontWeight: '800' },
} as const;