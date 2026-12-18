import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';
import { socialIcons } from './socialIcons';

export const meccDarkTheme = defineTheme({
  name: 'mecc-dark',
  extends: neutralTheme,
  icons: socialIcons,
  typography: {
    body: {
      family: 'Geist Sans',
      fallbacks:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
    heading: {
      family: 'Geist Sans',
      fallbacks:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
  },
  tokens: {
    '--color-background-body': ['#F4F4F0', '#1F1F22'],
    '--color-background-surface': ['#F4F4F0', '#1F1F22'],
    '--color-background-card': ['#EAEAE4', '#161618'],
    '--color-background-popover': ['#EAEAE4', '#141416'],
    '--color-background-muted': ['#E3E3DC', '#232327'],
    '--color-accent': ['#0052A3', '#2563EB'],
    '--color-on-accent': ['#FFFFFF', '#FFFFFF'],
    '--color-accent-muted': ['#D8E8FA', '#1E3554'],
    '--color-text-accent': ['#0052A3', '#6BAEFF'],
    '--color-icon-accent': ['#0052A3', '#6BAEFF'],
    '--color-neutral': ['#DCDCD4', '#2C2C30'],
    '--color-overlay-hover': ['#0000000A', '#FFFFFF0D'],
  },
});
