/**
 * React Native Paper Theme - Marketplace App
 * Clean commerce-friendly Light & Dark color palettes
 */
import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

const fontConfig = {
  displayLarge: { fontFamily: 'System', fontWeight: '700' as const, fontSize: 57, lineHeight: 64, letterSpacing: -0.25 },
  headlineLarge: { fontFamily: 'System', fontWeight: '600' as const, fontSize: 32, lineHeight: 40 },
  headlineMedium: { fontFamily: 'System', fontWeight: '600' as const, fontSize: 28, lineHeight: 36 },
  headlineSmall: { fontFamily: 'System', fontWeight: '600' as const, fontSize: 24, lineHeight: 32 },
  titleLarge: { fontFamily: 'System', fontWeight: '600' as const, fontSize: 22, lineHeight: 28 },
  titleMedium: { fontFamily: 'System', fontWeight: '500' as const, fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
  titleSmall: { fontFamily: 'System', fontWeight: '500' as const, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  bodyLarge: { fontFamily: 'System', fontWeight: '400' as const, fontSize: 16, lineHeight: 24, letterSpacing: 0.5 },
  bodyMedium: { fontFamily: 'System', fontWeight: '400' as const, fontSize: 14, lineHeight: 20, letterSpacing: 0.25 },
  bodySmall: { fontFamily: 'System', fontWeight: '400' as const, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
  labelLarge: { fontFamily: 'System', fontWeight: '500' as const, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  labelMedium: { fontFamily: 'System', fontWeight: '500' as const, fontSize: 12, lineHeight: 16, letterSpacing: 0.5 },
  labelSmall: { fontFamily: 'System', fontWeight: '500' as const, fontSize: 11, lineHeight: 16, letterSpacing: 0.5 },
};

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#EE4D2D',
    primaryContainer: '#E8F0FE',
    secondary: '#FF8F00',
    secondaryContainer: '#FFF3E0',
    tertiary: '#2E7D32',
    tertiaryContainer: '#E8F5E9',
    surface: '#FFFFFF',
    surfaceVariant: '#F8F9FA',
    background: '#F4F6F9',
    error: '#D93025',
    errorContainer: '#FCE8E6',
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onTertiary: '#FFFFFF',
    onSurface: '#202124',
    onSurfaceVariant: '#5F6368',
    onBackground: '#202124',
    outline: '#DADCE0',
    outlineVariant: '#E8EAED',
  },
  roundness: 10,
  fonts: {
    ...MD3LightTheme.fonts,
    ...fontConfig,
  },
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#EE4D2D',
    primaryContainer: '#174EA6',
    secondary: '#FF8F00',
    secondaryContainer: '#4E342E',
    tertiary: '#81C995',
    tertiaryContainer: '#1B5E20',
    surface: '#1E2025',
    surfaceVariant: '#282B33',
    background: '#121316',
    error: '#F28B82',
    errorContainer: '#5C1916',
    onPrimary: '#0B1E3D',
    onSecondary: '#2E1500',
    onTertiary: '#0A2E14',
    onSurface: '#E8EAED',
    onSurfaceVariant: '#9AA0A6',
    onBackground: '#E8EAED',
    outline: '#3C4043',
    outlineVariant: '#2D3035',
  },
  roundness: 10,
  fonts: {
    ...MD3DarkTheme.fonts,
    ...fontConfig,
  },
};
