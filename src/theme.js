import { createTheme } from '@mui/material/styles';

const futura = '"Futura", "Century Gothic", "Trebuchet MS", -apple-system, sans-serif';
const inter = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const theme = createTheme({
  palette: {
    background: {
      default: '#EEE9DF',
      paper: '#EEE9DF',
    },
    primary: {
      main: '#1B2632',
    },
    text: {
      primary: '#1B2632',
      secondary: '#1B2632',
    },
  },
  typography: {
    fontFamily: inter,
    h1: { fontFamily: futura },
    h2: { fontFamily: futura },
    h3: { fontFamily: futura },
    h4: { fontFamily: futura },
    h5: { fontFamily: futura },
    h6: { fontFamily: futura },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontFamily: inter,
          fontWeight: 600,
          letterSpacing: 0.3,
        },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'small' },
    },
  },
});

export default theme;
