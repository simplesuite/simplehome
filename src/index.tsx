import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import Snackbar from '@mui/material/Snackbar';
import { ThemeProvider, useColorScheme } from '@mui/material/styles';
import '@fontsource/roboto/latin-300.css';
import '@fontsource/roboto/latin-400.css';
import '@fontsource/roboto/latin-500.css';
import '@fontsource/roboto/latin-700.css';
import App from './App';
import { appBackground, theme } from './ui/theme';

function UpdatePrompt() {
    const [open, setOpen] = useState(false);
    const [update, setUpdate] = useState<(() => Promise<void>) | null>(null);

    useEffect(() => {
        let registration: ServiceWorkerRegistration | undefined;
        let checking = false;

        async function checkForUpdate() {
            if (!registration || checking || document.visibilityState !== 'visible') return;
            checking = true;
            try { await registration.update(); }
            catch { /* The next foreground check can retry after a network failure. */ }
            finally { checking = false; }
        }

        const applyUpdate = registerSW({
            immediate: true,
            onNeedRefresh: () => setOpen(true),
            onRegisteredSW: (_url, registered) => { registration = registered; },
        });
        document.addEventListener('visibilitychange', checkForUpdate);
        window.addEventListener('focus', checkForUpdate);
        setUpdate(() => () => applyUpdate(true));
        return () => {
            document.removeEventListener('visibilitychange', checkForUpdate);
            window.removeEventListener('focus', checkForUpdate);
        };
    }, []);

    return <Snackbar open={open} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ mt: 'env(safe-area-inset-top, 0px)' }}>
        <Alert severity="info" variant="filled" action={<>
            <Button color="inherit" size="small" onClick={() => setOpen(false)}>Later</Button>
            <Button color="inherit" size="small" onClick={() => { void update?.(); }}>Update</Button>
        </>}>A new version is available.</Alert>
    </Snackbar>;
}

function BrowserThemeColor() {
    const { mode, systemMode } = useColorScheme();
    const scheme = (mode === 'system' ? systemMode : mode) ?? 'dark';

    useEffect(() => {
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', appBackground[scheme]);
    }, [scheme]);

    return null;
}

createRoot(document.getElementById('root')!).render(
    <ThemeProvider theme={theme} defaultMode="dark" modeStorageKey="simplehome.mode" disableTransitionOnChange noSsr>
        <CssBaseline enableColorScheme />
        <BrowserThemeColor />
        <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>
        <UpdatePrompt />
    </ThemeProvider>,
);
