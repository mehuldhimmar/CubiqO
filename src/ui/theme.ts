import { createContext, createElement, useContext, type ReactNode } from 'react';
import type { ThemePreference } from '../engine';

export type Palette = {
  background: string;
  surface: string;
  surfaceAlt: string;
  boardEmpty: string;
  line: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentDark: string;
  danger: string;
  success: string;
  blockPalette: readonly string[];
};

const palettes: Record<ThemePreference, Palette> = {
  dark: {
    background: '#0F1220',
    surface: '#1A1E33',
    surfaceAlt: '#212642',
    boardEmpty: '#262B45',
    line: '#313A63',
    textPrimary: '#F4F6FF',
    textSecondary: '#9AA3C7',
    accent: '#FFB020',
    accentDark: '#1A1400',
    danger: '#FF6B6B',
    success: '#57D9A3',
    blockPalette: ['#4F8CFF', '#FF6B6B', '#57D9A3', '#B388FF', '#FFC94D', '#4DD0E1'],
  },
  light: {
    background: '#F3F5FB',
    surface: '#FFFFFF',
    surfaceAlt: '#E9EDF6',
    boardEmpty: '#DDE3F0',
    line: '#D3DAEA',
    textPrimary: '#1B1F33',
    textSecondary: '#6B748F',
    accent: '#FFB020',
    accentDark: '#7A4D00',
    danger: '#E5484D',
    success: '#2FA47A',
    blockPalette: ['#4F8CFF', '#FF6B6B', '#57D9A3', '#B388FF', '#FFC94D', '#4DD0E1'],
  },
};

// Backward-compatible default (dark) palette.
export const colors: Palette = palettes.dark;

export function getTheme(theme: ThemePreference): Palette {
  return palettes[theme];
}

export const ThemeContext = createContext<Palette>(colors);

export function ThemeProvider({ theme, children }: { theme: ThemePreference; children: ReactNode }) {
  return createElement(ThemeContext.Provider, { value: getTheme(theme) }, children);
}

export function useTheme(): Palette {
  return useContext(ThemeContext);
}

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