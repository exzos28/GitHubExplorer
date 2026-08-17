import { StyleSheet } from 'react-native-unistyles';

export const lightTheme = {
  colors: {
    background: '#ffffff',
    surface: '#f5f5f7',
    border: '#e2e2e6',
    text: '#0f0f10',
    textSecondary: '#6b6b70',
    primary: '#2f80ed',
    star: '#f2994a',
    danger: '#eb5757',
  },
} as const;

export const darkTheme = {
  colors: {
    background: '#0f0f10',
    surface: '#1c1c1e',
    border: '#2c2c2e',
    text: '#f5f5f7',
    textSecondary: '#9a9aa0',
    primary: '#5b9dff',
    star: '#f2b46d',
    danger: '#ff6b6b',
  },
} as const;

const appThemes = {
  light: lightTheme,
  dark: darkTheme,
};

const breakpoints = {
  xs: 0,
  sm: 400,
  md: 700,
  lg: 1000,
};

type AppThemes = typeof appThemes;
type AppBreakpoints = typeof breakpoints;

declare module 'react-native-unistyles' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- required module augmentation shape
  export interface UnistylesThemes extends AppThemes {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- required module augmentation shape
  export interface UnistylesBreakpoints extends AppBreakpoints {}
}

StyleSheet.configure({
  themes: appThemes,
  breakpoints,
  settings: {
    adaptiveThemes: true,
  },
});
