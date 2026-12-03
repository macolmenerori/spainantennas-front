import type { CSSProperties } from 'react';

import { createTheme, type Theme } from '@mui/material/styles';

export type ThemeMode = 'light' | 'dark';

// ─── Font families (Fontsource static packages, imported in root.tsx) ─────────
// Michroma has a single weight (400): never set another weight on it.
const DISPLAY = '"Michroma", "Saira", system-ui, sans-serif';
const BODY = '"Saira", system-ui, -apple-system, "Segoe UI", sans-serif';

// ─── SpainAntennas custom token namespace (tokens with no native MUI home) ────
interface SaColors {
  /** Subtle fills: selected language segment, hover fills. */
  surface2: string;
  /** Border of unchecked checkboxes. */
  checkBorder: string;
  /** Theme switch track (off = light, on = dark). */
  switchTrack: string;
  /** Theme switch knob. */
  switchKnob: string;
  /** 2px ring around map markers. */
  markerRing: string;
  /** Soft shadow under map markers and clusters (DESIGN.md §6.8). */
  markerShadow: string;
}

interface SaAntennaColors {
  radio: string;
  tv: string;
  dab: string;
}

/**
 * Placement status (badge text; the badge fill is the same color at low alpha). The
 * active green leans yellow so it never reads as the TV marker green.
 */
interface SaStatusColors {
  active: string;
  inactive: string;
  unknown: string;
}

interface SaRadii {
  sm: number;
  md: number;
  full: number;
}

interface SaMotion {
  /** Color changes: hover, checkbox (ms). */
  fast: number;
  /** Theme cross-fade and switch knob slide (ms). */
  theme: number;
  easing: string;
}

interface SaZIndex {
  map: number;
  markers: number;
  float: number;
  navbar: number;
  popover: number;
}

interface SaTokens {
  colors: SaColors;
  antenna: SaAntennaColors;
  status: SaStatusColors;
  shadowFloat: string;
  radii: SaRadii;
  motion: SaMotion;
  z: SaZIndex;
}

// Theme-invariant tokens (DESIGN.md §4).
const radii: SaRadii = { sm: 3, md: 4, full: 9999 };
const motion: SaMotion = { fast: 150, theme: 200, easing: 'ease' };
const z: SaZIndex = { map: 0, markers: 1, float: 2, navbar: 3, popover: 10 };

// ─── Per-mode color tokens (DESIGN.md §3.1–3.2, §3.4) ─────────────────────────
interface ModeTokens {
  bg: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  onAccent: string;
  sa: SaTokens;
}

const light: ModeTokens = {
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  text: '#1B2330',
  textMuted: '#5E6978',
  border: '#DCE1E8',
  accent: '#1D4ED8',
  onAccent: '#FFFFFF',
  sa: {
    colors: {
      surface2: '#F2F4F7',
      checkBorder: '#9AA4B2',
      switchTrack: '#DCE1E8',
      switchKnob: '#FFFFFF',
      markerRing: '#FFFFFF',
      markerShadow: 'rgba(0, 0, 0, 0.25)'
    },
    antenna: { radio: '#D4A106', tv: '#1E9E5A', dab: '#3B6FF0' },
    status: { active: '#2A6E1B', inactive: '#B42318', unknown: '#566170' },
    shadowFloat: '0 1px 2px rgba(16, 24, 40, 0.06), 0 4px 14px rgba(16, 24, 40, 0.07)',
    radii,
    motion,
    z
  }
};

const dark: ModeTokens = {
  bg: '#1E2A3A',
  surface: '#253346',
  text: '#E6EBF2',
  textMuted: '#9DABBD',
  border: '#3A4A60',
  accent: '#7AA7FF',
  onAccent: '#0F1E38',
  sa: {
    colors: {
      surface2: '#2D3C51',
      checkBorder: '#6E7E94',
      switchTrack: '#7AA7FF',
      switchKnob: '#1E2A3A',
      markerRing: '#1E2A3A',
      markerShadow: 'rgba(0, 0, 0, 0.25)'
    },
    antenna: { radio: '#F2C94C', tv: '#4CC38A', dab: '#7AA7FF' },
    status: { active: '#9BD66A', inactive: '#FF9A91', unknown: '#AFBCCC' },
    shadowFloat: '0 1px 2px rgba(5, 10, 20, 0.3), 0 6px 18px rgba(5, 10, 20, 0.28)',
    radii,
    motion,
    z
  }
};

// ─── Typography variants (DESIGN.md §2.3 type scale as named MUI variants) ────
const display: CSSProperties = { fontFamily: DISPLAY, fontWeight: 400 };

const variants = {
  displayLg: { ...display, fontSize: 32, lineHeight: 1.3, letterSpacing: '0.01em' },
  displayMd: { ...display, fontSize: 16, lineHeight: 1.4, letterSpacing: '0.04em' },
  wordmark: { ...display, fontSize: 15, lineHeight: 1, letterSpacing: '0.02em' },
  captionDisplay: {
    ...display,
    fontSize: 10,
    lineHeight: 1.4,
    letterSpacing: '0.22em',
    textTransform: 'uppercase'
  },
  nav: {
    fontFamily: BODY,
    fontSize: 13,
    fontWeight: 400,
    lineHeight: 1,
    letterSpacing: '0.18em',
    textTransform: 'uppercase'
  },
  label: {
    fontFamily: BODY,
    fontSize: 13,
    fontWeight: 500,
    lineHeight: 1.2,
    letterSpacing: '0.16em',
    textTransform: 'uppercase'
  },
  control: {
    fontFamily: BODY,
    fontSize: 12,
    fontWeight: 400,
    lineHeight: 1,
    letterSpacing: '0.16em',
    textTransform: 'uppercase'
  },
  eyebrow: {
    fontFamily: BODY,
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.4,
    letterSpacing: '0.22em',
    textTransform: 'uppercase'
  },
  bodyLg: { fontFamily: BODY, fontSize: 18, fontWeight: 400, lineHeight: 1.7 },
  body: { fontFamily: BODY, fontSize: 16, fontWeight: 400, lineHeight: 1.75 },
  bodySm: { fontFamily: BODY, fontSize: 14, fontWeight: 400, lineHeight: 1.6 },
  fine: { fontFamily: BODY, fontSize: 11, fontWeight: 400, lineHeight: 1.3 }
} satisfies Record<string, CSSProperties>;

// Render custom variants on sensible elements (default fallback is <span>).
const variantMapping: Record<string, string> = {
  displayLg: 'h1',
  displayMd: 'h2',
  wordmark: 'span',
  captionDisplay: 'span',
  nav: 'span',
  label: 'span',
  control: 'span',
  eyebrow: 'span',
  bodyLg: 'p',
  body: 'p',
  bodySm: 'p',
  fine: 'span'
};

/**
 * Build the SpainAntennas MUI theme for the given mode. Single factory for both
 * light and dark; the active mode is owned by `ThemeModeProvider`.
 */
export function createAppTheme(mode: ThemeMode): Theme {
  const t = mode === 'dark' ? dark : light;

  return createTheme({
    palette: {
      mode,
      primary: { main: t.accent, contrastText: t.onAccent },
      background: { default: t.bg, paper: t.surface },
      text: { primary: t.text, secondary: t.textMuted },
      divider: t.border,
      action: { hover: t.sa.colors.surface2 }
    },
    sa: t.sa,
    shape: { borderRadius: radii.md },
    // Strict 4px base unit: theme.spacing(1) === '4px'.
    spacing: (factor: number) => `${factor * 4}px`,
    typography: {
      fontFamily: BODY,
      ...variants
    },
    components: {
      MuiTypography: {
        defaultProps: { variantMapping }
      },
      // DESIGN.md §4.4: no scaling effects.
      MuiButtonBase: {
        defaultProps: { disableRipple: true }
      }
    }
  });
}

// ─── TypeScript module augmentation ──────────────────────────────────────────
declare module '@mui/material/styles' {
  interface Theme {
    sa: SaTokens;
  }
  interface ThemeOptions {
    sa?: SaTokens;
  }
  interface TypographyVariants {
    displayLg: CSSProperties;
    displayMd: CSSProperties;
    wordmark: CSSProperties;
    captionDisplay: CSSProperties;
    nav: CSSProperties;
    label: CSSProperties;
    control: CSSProperties;
    eyebrow: CSSProperties;
    bodyLg: CSSProperties;
    body: CSSProperties;
    bodySm: CSSProperties;
    fine: CSSProperties;
  }
  interface TypographyVariantsOptions {
    displayLg?: CSSProperties;
    displayMd?: CSSProperties;
    wordmark?: CSSProperties;
    captionDisplay?: CSSProperties;
    nav?: CSSProperties;
    label?: CSSProperties;
    control?: CSSProperties;
    eyebrow?: CSSProperties;
    bodyLg?: CSSProperties;
    body?: CSSProperties;
    bodySm?: CSSProperties;
    fine?: CSSProperties;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    displayLg: true;
    displayMd: true;
    wordmark: true;
    captionDisplay: true;
    nav: true;
    label: true;
    control: true;
    eyebrow: true;
    bodyLg: true;
    body: true;
    bodySm: true;
    fine: true;
  }
}
