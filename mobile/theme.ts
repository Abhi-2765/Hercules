export const theme = {
  colors: {
    background: '#080808',
    surface: '#111111',
    surfaceRaised: '#171717',
    surfaceHigh: '#262626',
    surfaceActive: '#12261C',

    textPrimary: '#FFFFFF',
    textSecondary: '#8E8E8E',
    textOnAccent: '#080808',

    accent: '#00FF88',
    border: '#1E1E1E',
    danger: '#FF4D4D',
    dangerBorder: '#331A1A',
  },
  radius: {
    sm: 8,
    card: 12,
    pill: 9999,
  },
  space: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  minTapHeight: 48,
  fonts: {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semiBold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
    display: 'PlusJakartaSans_700Bold',
    body: 'PlusJakartaSans_400Regular',
  },
} as const;