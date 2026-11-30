import { MD3LightTheme } from 'react-native-paper';

export const lightTheme = {
  ...MD3LightTheme,
  roundness: 16,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#3B7A75',
    onPrimary: '#FFFFFF',
    primaryContainer: '#E2F1EF',
    onPrimaryContainer: '#1F4744',
    secondary: '#D9825B',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#FCECE4',
    onSecondaryContainer: '#7A3E24',
    background: '#F8FAFC',
    onBackground: '#1E293B',
    surface: '#FFFFFF',
    onSurface: '#1E293B',
    surfaceVariant: '#EEF2F6',
    onSurfaceVariant: '#64748B',
    outline: '#CBD5E1',
    outlineVariant: '#E2E8F0',
    error: '#DC2626',
  },
};

export const darkTheme = lightTheme;
