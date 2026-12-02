import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2563eb'
    },
    secondary: {
      main: '#475569'
    },
    background: {
      default: '#f1f5f9',
      paper: '#ffffff'
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b'
    },
    error: {
      main: '#dc2626'
    },
    success: {
      main: '#15803d'
    },
    warning: {
      main: '#d97706'
    }
  },

  typography: {
    fontFamily: '"Segoe UI", Arial, sans-serif',
    h4: {
      fontWeight: 700,
      fontSize: '1.75rem'
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.5rem'
    },
    h6: {
      fontWeight: 600,
      fontSize: '1.15rem'
    },
    subtitle2: {
      fontWeight: 600
    },
    button: {
      textTransform: 'none',
      fontWeight: 600
    }
  },

  shape: {
    borderRadius: 8
  },

  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true
      },
      styleOverrides: {
        root: {
          borderRadius: 8
        }
      }
    }
  }
})

export default theme