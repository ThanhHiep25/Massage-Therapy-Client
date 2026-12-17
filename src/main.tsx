import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from './hooks/theme/ThemeContext.tsx'
import { CssBaseline, ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material'

const muiTheme = createTheme({
  typography: {
    fontFamily: '"Geist", system-ui, -apple-system, sans-serif',
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <MuiThemeProvider theme={muiTheme}>
        <CssBaseline />
        <App />
      </MuiThemeProvider>
    </ThemeProvider>
  </StrictMode>,
)
