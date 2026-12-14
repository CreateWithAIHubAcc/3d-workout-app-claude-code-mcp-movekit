// RepRoom design tokens. See DESIGN.md for the rules behind them.
import { Platform, type TextStyle } from 'react-native';

/** One dark theme, whatever the system setting (DESIGN.md §2). */
const dark = {
  background: '#0A0A09',
  surface: '#151513',
  surfaceAlt: '#1F1F1C',
  border: '#2A2A26',
  text: '#F4F4EF',
  textMuted: '#9A9A92',
  textFaint: '#5E5E58',
  accent: '#D4FF3A',
  accentText: '#0A0A09',
  accentSoft: '#232B0C',
  /** Exactly the MoveKit studio backdrop, so clips blend into their frame. */
  stage: '#EDEDEA',
  stageText: '#1C1C1A',
  success: '#5BE38B',
  successSoft: '#13291B',
  danger: '#FF5A4E',
  warning: '#FFB547',
} as const;

export type Colors = { [K in keyof typeof dark]: string };

export const colors: Colors = dark;
/** The workout player uses the same dark palette. */
export const playerColors: Colors = dark;

export function useColors(): Colors {
  return dark;
}

/** On web, native tabs render as a floating bar at the top; leave room for it. */
export const tabTopInset = Platform.OS === 'web' ? 64 : 0;

export const space = { xs: 4, sm: 8, md: 12, base: 16, lg: 20, xl: 28, xxl: 40 } as const;
export const radius = { sm: 10, md: 16, lg: 24, pill: 999 } as const;
export const motion = { fast: 150, base: 250, slow: 450 } as const;

/** Font family names registered in src/app/_layout.tsx. */
export const families = {
  display: 'BarlowCondensed_800ExtraBold',
  displayBold: 'BarlowCondensed_700Bold',
} as const;

const tabular: TextStyle['fontVariant'] = ['tabular-nums'];

export const font = {
  hero: { fontFamily: families.display, fontSize: 120, lineHeight: 112, fontVariant: tabular },
  display: { fontFamily: families.display, fontSize: 56, lineHeight: 56, fontVariant: tabular },
  title: { fontFamily: families.display, fontSize: 40, lineHeight: 42, textTransform: 'uppercase', letterSpacing: 0.5 },
  heading: { fontFamily: families.displayBold, fontSize: 26, lineHeight: 30, textTransform: 'uppercase', letterSpacing: 0.5 },
  stat: { fontFamily: families.display, fontSize: 34, lineHeight: 36, fontVariant: tabular },
  body: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  button: { fontSize: 17, fontWeight: '700' },
  small: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  label: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2 },
  number: { fontVariant: tabular },
} as const satisfies Record<string, TextStyle>;
