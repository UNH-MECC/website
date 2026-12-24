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
    '--color-background-body': ['#FFFFFF', '#131211'],
    '--color-background-surface': ['#FFFFFF', '#131211'],
    '--color-background-card': ['#F7F7F8', '#1B1A18'],
    '--color-background-popover': ['#FFFFFF', '#131211'],
    '--color-background-muted': ['#F1F1F3', '#22201E'],
    '--color-accent': ['#2563EB', '#2563EB'],
    '--color-on-accent': ['#FFFFFF', '#FFFFFF'],
    '--color-accent-muted': ['#D8E8FA', '#1E3554'],
    '--color-text-accent': ['#2563EB', '#6BAEFF'],
    '--color-icon-accent': ['#2563EB', '#6BAEFF'],
    '--color-neutral': ['#E4E4E7', '#2A2826'],
    '--color-border': ['#00000014', '#FFFFFF14'],
    '--color-overlay-hover': ['#0000000D', '#FFFFFF0D'],
    '--color-overlay-pressed': ['#0000000D', '#FFFFFF0D'],
    '--radius-element': '0.375rem',
  },
});
