export const colors = {
  background: '#fffaf5',
  surface: '#faf5ef',
  text: '#2d2420',
  textSecondary: '#6a5a4a',
  textMuted: '#8a7a6a',
  textLight: '#a89888',
  accent: '#d4763a',
  accentLight: 'rgba(212, 118, 58, 0.1)',
  border: '#e8ddd0',
  borderLight: '#d4c8b8',
  dog: '#d4a574',
  cat: '#a5b5c4',
  lost: '#c0392b',
  lostLight: 'rgba(192, 57, 43, 0.1)',
  success: '#5ea85e',
  white: '#ffffff',
  black: '#000000',
  mapBackground: '#e8e2d8',
  camera: '#3a3530',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  section: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const fonts = {
  regular: { fontSize: 14, color: colors.text },
  small: { fontSize: 12, color: colors.textSecondary },
  caption: { fontSize: 11, color: colors.textMuted },
  title: { fontSize: 22, fontWeight: '700' as const, color: colors.text },
  subtitle: { fontSize: 16, fontWeight: '600' as const, color: colors.text },
} as const;
