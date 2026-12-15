import { useEffect, useState, type FormEvent } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { errorMessage } from './home/data';
import { hasCustomBackend, hasRuntimeConfig, resetBackend, saveBackend, SUPABASE_KEY, SUPABASE_URL } from './lib/supabase';
import { AuthDialog } from './ui/AuthDialog';

const confirmationKey = 'simplehome.backend-config.saved';

export function BackendConfigPage() {
    const [mode, setMode] = useState(hasCustomBackend ? 'custom' : 'production');
    const [url, setUrl] = useState(hasCustomBackend ? SUPABASE_URL : '');
    const [key, setKey] = useState(hasCustomBackend ? SUPABASE_KEY : '');
    const [saved, setSaved] = useState(() => sessionStorage.getItem(confirmationKey) === 'true');
    const [problem, setProblem] = useState('');

    useEffect(() => { sessionStorage.removeItem(confirmationKey); }, []);

    function saveConfiguration(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (hasRuntimeConfig) return;
        setProblem('');
        setSaved(false);
        try {
            if (mode === 'production') resetBackend();
            else saveBackend(url.trim(), key.trim());
            sessionStorage.setItem(confirmationKey, 'true');
            // The Supabase client is initialized when the app loads.
            window.location.replace('/backend-config');
        } catch (error) {
            setProblem(errorMessage(error));
        }
    }

    return <AuthDialog title="Backend Configuration">
        <Box component="form" onSubmit={saveConfiguration} sx={{ width: 360, maxWidth: '100%', px: 3, pt: 3, pb: 4 }}>
            <Grid container rowSpacing={2}>
                <Grid size={12}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <IconButton component={RouterLink} to="/login" aria-label="Back to login" size="small"><ArrowBack /></IconButton>
                        <Box component="img" src="/simplehome.svg" alt="" width={36} height={36} />
                        <Typography variant="h6" sx={{ fontWeight: 500 }}>Backend Configuration</Typography>
                    </Stack>
                </Grid>
                {hasRuntimeConfig ? <Grid size={12}>
                    <Alert severity="info" variant="outlined">The server supplies this deployment’s Supabase settings through <code>config.js</code>.</Alert>
                </Grid> : <>
                    <Grid size={12}>
                        <Typography variant="body2" color="text.secondary">Choose the production backend or connect to your own Supabase instance.</Typography>
                    </Grid>
                    <Grid size={12}>
                        <FormControl>
                            <FormLabel id="backend-selection-label">Backend</FormLabel>
                            <RadioGroup name="backend" aria-labelledby="backend-selection-label" value={mode}
                                onChange={event => { setMode(event.target.value); setSaved(false); setProblem(''); }}>
                                <FormControlLabel value="production" control={<Radio />} label="Production (default)" />
                                <FormControlLabel value="custom" control={<Radio />} label="Custom Supabase instance" />
                            </RadioGroup>
                        </FormControl>
                    </Grid>
                    {mode === 'custom' && <>
                        <Grid size={12}>
                            <TextField name="url" type="url" label="Supabase URL" placeholder="https://your-project.supabase.co"
                                size="medium" required value={url} onChange={event => { setUrl(event.target.value); setSaved(false); }} />
                        </Grid>
                        <Grid size={12}>
                            <TextField name="key" label="Supabase Anon Key" placeholder="your-anon-key-here"
                                size="medium" required multiline maxRows={3} autoComplete="off"
                                value={key} onChange={event => { setKey(event.target.value); setSaved(false); }} />
                        </Grid>
                    </>}
                    {problem && <Grid size={12}><Alert severity="error">{problem}</Alert></Grid>}
                    {saved && <Grid size={12}><Alert severity="success">Configuration saved. Return to login to sign in.</Alert></Grid>}
                    <Grid size={12}>
                        <Button type="submit" variant="contained" fullWidth disableElevation={false} sx={{ mt: 1 }}>Save Configuration</Button>
                    </Grid>
                </>}
                <Grid size={12}><Button component={RouterLink} to="/login" fullWidth size="small">Back to Login</Button></Grid>
            </Grid>
        </Box>
    </AuthDialog>;
}
