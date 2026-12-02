import { createTheme } from '@mui/material/styles';

export const tema = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    background: { default: '#f4f6fb' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
    button: { fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { border: '1px solid #e3e7ef', boxShadow: '0 2px 10px rgba(20, 40, 80, 0.05)' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
  },
});
