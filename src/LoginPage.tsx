import { useEffect, useState, type FormEvent } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Storage from '@mui/icons-material/Storage';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { errorMessage } from './home/data';
import { backendConfigChanged, hasCustomBackend, hasRuntimeConfig, isSelfHosted, supabase } from './lib/supabase';
import { AuthDialog } from './ui/AuthDialog';

export function LoginPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [pending, setPending] = useState(false);
    const [problem, setProblem] = useState('');

    useEffect(() => {
        function refreshBackend() {
            if (backendConfigChanged()) window.location.reload();
        }
        refreshBackend();
        window.addEventListener('pageshow', refreshBackend);
        return () => window.removeEventListener('pageshow', refreshBackend);
    }, []);

    async function signIn(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending || !email.trim() || !password) return;
        if (backendConfigChanged()) {
            window.location.reload();
            return;
        }
        setPending(true);
        setProblem('');
        try {
            const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
            if (error) throw error;
            navigate('/overview', { replace: true });
        } catch (error) {
            setProblem(errorMessage(error));
        } finally {
            setPending(false);
        }
    }

    return <AuthDialog title="Sign in to simpleHome">
        <Box component="form" onSubmit={signIn} sx={{ width: 300, maxWidth: '100%', px: 3, pt: 3, pb: 5 }}>
            <Grid container rowSpacing={2}>
                <Grid size={12} sx={{ my: 5 }}>
                    <Stack direction="row" sx={{ alignItems: 'center' }}>
                        <Box component="img" src="/simplehome.svg" alt="" width={50} height={50} />
                        <Typography variant="h5" component="span" color="text.secondary" sx={{ ml: 1, fontWeight: 100, letterSpacing: 0 }}>
                            simple
                        </Typography>
                        <Typography variant="h5" component="span" sx={{ fontWeight: 400, letterSpacing: 0 }}>Home</Typography>
                    </Stack>
                </Grid>
                <Grid size={12} sx={{ pb: 1 }}><Typography variant="body2">Sign in to continue.</Typography></Grid>
                <Grid size={12}>
                    <TextField label="Email" name="email" type="email" size="medium" autoFocus autoComplete="email"
                        value={email} onChange={event => setEmail(event.target.value)} slotProps={{ htmlInput: { required: true } }} />
                </Grid>
                <Grid size={12}>
                    <TextField label="Password" name="password" type={showPassword ? 'text' : 'password'} size="medium"
                        autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)}
                        slotProps={{ htmlInput: { required: true }, input: { endAdornment: <InputAdornment position="end">
                            <IconButton type="button" edge="end" aria-label={showPassword ? 'Hide password' : 'Show password'}
                                onMouseDown={event => event.preventDefault()} onClick={() => setShowPassword(value => !value)}>
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                        </InputAdornment> } }} />
                </Grid>
                <Grid size={12}><Typography variant="body2" color="error" aria-live="polite">{problem}</Typography></Grid>
                <Grid size={12}>
                    <Button type="submit" variant="contained" fullWidth disableElevation={false} loading={pending}
                        disabled={!email.trim() || !password} sx={{ mt: 1 }}>Sign in</Button>
                </Grid>
                <Grid size={12}>
                    {hasRuntimeConfig || hasCustomBackend || isSelfHosted ?
                        <Typography variant="body2" color="text.secondary">Forgot your password? Contact your administrator.</Typography> :
                        <Button component={RouterLink} to="/forgot-password" size="small">Forgot password?</Button>}
                </Grid>
                <Grid size={12}>
                    <Typography component="span" variant="body2">Don’t have an account? </Typography>
                    <Button component={RouterLink} to="/signup" size="small">Sign up</Button>
                </Grid>
                <Grid size={12} sx={{ textAlign: 'center' }}>
                    <Button component={RouterLink} to="/backend-config" size="small" startIcon={<Storage />}>Configure Backend</Button>
                    {hasCustomBackend && <Chip label="Custom backend" size="small" color="info" variant="outlined" sx={{ ml: 1 }} />}
                </Grid>
            </Grid>
        </Box>
    </AuthDialog>;
}
