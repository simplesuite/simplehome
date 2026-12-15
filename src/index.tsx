import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import Snackbar from '@mui/material/Snackbar';
import { ThemeProvider } from '@mui/material/styles';
import '@fontsource/roboto/latin-300.css';
import '@fontsource/roboto/latin-400.css';
import '@fontsource/roboto/latin-500.css';
import '@fontsource/roboto/latin-700.css';
import App from './App';
import { theme } from './ui/theme';

function UpdatePrompt() {
    const [open, setOpen] = useState(false);
    const [update, setUpdate] = useState<(() => Promise<void>) | null>(null);

    useEffect(() => {
        const applyUpdate = registerSW({ onNeedRefresh: () => setOpen(true) });
        setUpdate(() => () => applyUpdate(true));
    }, []);

    return <Snackbar open={open} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ mt: 'env(safe-area-inset-top, 0px)' }}>
        <Alert severity="info" variant="filled" action={<>
            <Button color="inherit" size="small" onClick={() => setOpen(false)}>Later</Button>
            <Button color="inherit" size="small" onClick={() => { void update?.(); }}>Update</Button>
        </>}>A new version is available.</Alert>
    </Snackbar>;
}

createRoot(document.getElementById('root')!).render(
    <ThemeProvider theme={theme} defaultMode="dark" modeStorageKey="simplehome.mode" disableTransitionOnChange noSsr>
        <CssBaseline enableColorScheme />
        <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>
        <UpdatePrompt />
    </ThemeProvider>,
);
