export const theme = {
  colors: {
    background: '#0B0B0B',
    surface: '#121212',
    surfaceRaised: '#161616',
    surfaceHigh: '#2A2A2A',
    surfaceActive: '#1E2922',

    textPrimary: '#FFFFFF',
    textSecondary: '#8A8A8A',
    textOnAccent: '#0B0B0B',

    accent: '#00FF88',
    border: '#1F1F1F',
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
    display: 'System', // switch to 'SpaceGrotesk' once we add the font
    body: 'System',    // switch to 'Inter' once we add the font
  },
} as const;