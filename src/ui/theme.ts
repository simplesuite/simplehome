import { createTheme } from '@mui/material/styles';

export const appBackground = { light: '#f8fafc', dark: '#161719' };

export const theme = createTheme({
    cssVariables: { colorSchemeSelector: 'class' },
    colorSchemes: {
        light: {
            palette: {
                primary: { main: '#285b49', dark: '#153c33', light: '#5d9178', contrastText: '#ffffff' },
                secondary: { main: '#526d5d' },
                background: { default: appBackground.light, paper: '#ffffff' },
                text: { primary: '#0f172a', secondary: '#64748b' },
                divider: '#e2e8f0',
            },
        },
        dark: {
            palette: {
                primary: { main: '#a7d4ad', dark: '#7fb589', light: '#c4e6c7', contrastText: '#153c33' },
                secondary: { main: '#b4c8ba' },
                background: { default: appBackground.dark, paper: '#202023' },
                text: { primary: '#f8fafc', secondary: '#94a3b8' },
                divider: '#334155',
            },
        },
    },
    typography: {
        fontFamily: 'Roboto, system-ui, sans-serif',
        h4: { fontWeight: 700, letterSpacing: '-0.025em' },
        h5: { fontWeight: 700, letterSpacing: '-0.02em' },
        h6: { fontWeight: 700 },
        subtitle1: { fontWeight: 700 },
    },
    shape: { borderRadius: 4 },
    components: {
        MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { borderRadius: 16, textTransform: 'none', fontWeight: 700 } },
        },
        MuiChip: { styleOverrides: { root: { borderRadius: 999 } } },
        MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12 } } },
        MuiTextField: { defaultProps: { fullWidth: true, size: 'small' } },
        MuiDialog: {
            styleOverrides: {
                container: {
                    paddingTop: 'env(safe-area-inset-top, 0px)',
                    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
                    paddingLeft: 'env(safe-area-inset-left, 0px)',
                    paddingRight: 'env(safe-area-inset-right, 0px)',
                },
                paper: { borderRadius: 16 },
            },
        },
        MuiAlert: { styleOverrides: { root: { borderRadius: 12 } } },
        MuiCssBaseline: {
            styleOverrides: theme => ({
                a: { textUnderlineOffset: '0.18em' },
                ':focus-visible': { outline: `2px solid ${theme.vars?.palette.primary.main}`, outlineOffset: 2 },
                '@media (pointer: coarse)': {
                    '.MuiInputBase-input': { fontSize: 'max(1em, 16px)' },
                },
            }),
        },
    },
});
