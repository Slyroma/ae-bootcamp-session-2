import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1565C0' },
    secondary: { main: '#00897B' },
    background: {
      default: '#F7F9FC',
      paper: '#FFFFFF',
    },
    text: { primary: '#1A1A1A' },
    error: { main: '#C62828' },
    warning: {
      main: '#ED6C02',
      dark: '#6D2E00',
      light: '#FFF3E0',
    },
    success: { main: '#2E7D32' },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
    body1: { fontSize: '1rem' },
    body2: { fontSize: '0.875rem' },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          textTransform: 'none',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { minHeight: 44, minWidth: 44 } },
    },
  },
});

export default theme;