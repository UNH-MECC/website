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
    '--color-accent': ['#1F1F22', '#F1F1F1'],
    '--color-on-accent': ['#F4F4F0', '#111111'],
    '--color-accent-muted': ['#DCDCD4', '#2C2C30'],
    '--color-neutral': ['#DCDCD4', '#2C2C30'],
    '--color-overlay-hover': ['#0000000A', '#FFFFFF0D'],
  },
});
