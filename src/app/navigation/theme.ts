import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';

import { darkTheme, lightTheme } from '../../unistyles';

// syncs native-stack header with unistyles
export function getNavigationTheme(themeName: 'light' | 'dark'): Theme {
  const base = themeName === 'dark' ? DarkTheme : DefaultTheme;
  const colors = themeName === 'dark' ? darkTheme.colors : lightTheme.colors;

  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.danger,
    },
  };
}
