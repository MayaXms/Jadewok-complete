import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#F5F5F0',
    background: '#0D1B13',
    backgroundElement: '#1E2E22',
    backgroundSelected: '#2A3E2D',
    textSecondary: '#9DB4A0',
  },
  dark: {
    text: '#F5F5F0',
    background: '#0D1B13',
    backgroundElement: '#1E2E22',
    backgroundSelected: '#2A3E2D',
    textSecondary: '#9DB4A0',
  },
} as const;

export const Brand = {
  jade: '#2D6A4F',
  jadeLight: '#52B788',
  jadeDark: '#1B4332',
  gold: '#D4AF37',
  goldLight: '#F0D060',
  goldDark: '#A08020',
  bg: '#0D1B13',
  bgSurface: '#162217',
  bgCard: '#1E3323',
  border: '#2D4A35',
  textPrimary: '#F5F5F0',
  textSecondary: '#9DB4A0',
  textMuted: '#3D5A45',
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
