declare module '@mui/material';

declare module '@mui/material/styles' {
  import { ThemeOptions, Theme } from '@mui/material';
  export function createTheme(options?: ThemeOptions): Theme;
}
