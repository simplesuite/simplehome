import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Brand, Progress, ScreenHeading, Surface } from './ui/components';
import type { Session } from '@supabase/supabase-js';
import { hasRuntimeConfig, isSelfHosted, resetBackend, saveBackend, supabase, SUPABASE_KEY, SUPABASE_URL } from './lib/supabase';
import { acceptInvite, createHousehold, errorMessage, readHouseholds, type Household } from './home/data';
import { Dialog, field, requiredText } from './home/Editors';
import { Workspace } from './home/Workspace';
import { SubscriptionSettings } from './home/SubscriptionSettings';
import { additionalPropertyMessage, hasProAccess, readHomeSubscription, type HomeSubscription } from './lib/plan';

function AccountFrame({ title, children }: { title: string; children: ReactNode }) {
    return <Container component="main" maxWidth="xs" aria-labelledby="screen-heading" sx={{ pt: { xs: 4, sm: 9 }, pb: 4 }}>
        <ScreenHeading title={title} />
        <Stack spacing={2} alignItems="flex-start">
            <Brand />
            <Surface component="section" sx={{ width: '100%' }}>
                <Stack spacing={1.75}>
                    {children}
                </Stack>
            </Surface>
        </Stack>
    </Container>;
}

function AccountForm({ mode, session }: { mode: 'login' | 'signup' | 'forgot' | 'reset'; session: Session | null }) {
    const navigate = useNavigate();
    const [pending, setPending] = useState(false);
    const [problem, setProblem] = useState('');
    const [message, setMessage] = useState('');
    const title = { login: 'Sign in', signup: 'Create an account', forgot: 'Reset your password', reset: 'Choose a new password' }[mode];

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const email = field(form, 'email');
        const password = String(form.get('password') ?? '');
        setPending(true);
        setProblem('');
        setMessage('');
        try {
            switch (mode) {
                case 'login': {
                    const { error } = await supabase.auth.signInWithPassword({ email, password });
                    if (error) throw error;
                    navigate('/overview', { replace: true });
                    break;
                }
                case 'signup': {
                    const { data, error } = await supabase.auth.signUp({ email, password, options: {
                        data: { full_name: requiredText(form, 'name') }, emailRedirectTo: window.location.origin,
                    } });
                    if (error) throw error;
                    if (data.session) navigate('/overview', { replace: true });
                    else setMessage('Check your email for a confirmation link.');
                    break;
                }
                case 'forgot': {
                    const { error } = await supabase.auth.resetPasswordForEmail(email, {
                        redirectTo: new URL('/reset-password', window.location.origin).href,
                    });
                    if (error) throw error;
                    setMessage('If an account exists for that email, you’ll receive a reset link.');
                    break;
                }
                case 'reset': {
                    const { error } = await supabase.auth.updateUser({ password });
                    if (error) throw error;
                    navigate('/overview', { replace: true });
                    break;
                }
            }
        } catch (error) {
            setProblem(errorMessage(error));
        } finally {
            setPending(false);
        }
    }

    return <AccountFrame title={title}>
        {mode === 'login' && <Typography variant="body2" color="text.secondary">Use your SimpleSuite account.</Typography>}
        {mode === 'reset' && !session ? <Typography>Open the reset link from your email to continue.</Typography> :
            <Stack component="form" onSubmit={submit} spacing={1.75}>
                {mode === 'signup' && <TextField label="Name" name="name" required autoComplete="name" />}
                {mode !== 'reset' && <TextField label="Email" name="email" type="email" required autoComplete="email" />}
                {mode !== 'forgot' && <TextField label={mode === 'reset' ? 'New password' : 'Password'} name="password"
                    type="password" required autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    slotProps={{ htmlInput: { minLength: mode === 'login' ? undefined : 6 } }} />}
                {problem && <Alert severity="error">{problem}</Alert>}
                {message && <Alert severity="info" role="status">{message}</Alert>}
                <Button type="submit" variant="contained" loading={pending}>{pending ? 'Please wait…' : mode === 'forgot' ? 'Send reset link' : title}</Button>
            </Stack>}
        <Stack direction="row" useFlexGap flexWrap="wrap" gap={1.5}>
            {mode === 'login' ? <>
                <Link variant="body2" component={RouterLink} to="/signup">Create an account</Link>
                <Link variant="body2" component={RouterLink} to="/forgot-password">Forgot password?</Link>
                <Link variant="body2" component={RouterLink} to="/backend-config">Backend settings</Link>
            </> : <Link variant="body2" component={RouterLink} to="/login">Back to sign in</Link>}
        </Stack>
    </AccountFrame>;
}

function BackendConfig({ session }: { session: Session | null }) {
    const [problem, setProblem] = useState('');
    return <AccountFrame title="Backend settings">
        {hasRuntimeConfig ? <Typography>The server supplies this deployment’s Supabase settings through <code>config.js</code>.</Typography>
            : <Stack component="form" spacing={1.75} onSubmit={event => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                try {
                    saveBackend(field(form, 'url'), requiredText(form, 'key'));
                    window.location.assign('/');
                } catch (error) {
                    setProblem(errorMessage(error));
                }
            }}>
                <TextField label="Supabase URL" type="url" name="url" required defaultValue={SUPABASE_URL} />
                <TextField label="Publishable or anon key" name="key" required defaultValue={SUPABASE_KEY} autoComplete="off" />
                {problem && <Alert severity="error">{problem}</Alert>}
                <Stack direction="row" gap={0.75} flexWrap="wrap">
                    <Button type="submit" variant="contained">Save backend</Button>
                    <Button onClick={() => { resetBackend(); window.location.assign('/'); }}>Use default backend</Button>
                </Stack>
            </Stack>}
        <Link variant="body2" component={RouterLink} to={session ? '/overview' : '/login'}>Back</Link>
    </AccountFrame>;
}

function SignedIn({ session }: { session: Session }) {
    const { id: userId, email, user_metadata } = session.user;
    const { pathname } = useLocation();
    const [profileName, setProfileName] = useState('');
    const [households, setHouseholds] = useState<Household[] | null>(null);
    const [subscription, setSubscription] = useState<HomeSubscription | null>(null);
    const [joining, setJoining] = useState(false);
    const [selected, setSelected] = useState(() => localStorage.getItem(`simplehome.household.${userId}`) ?? '');
    const [problem, setProblem] = useState('');
    const [version, setVersion] = useState(0);
    const [pending, setPending] = useState(false);

    useEffect(() => {
        let current = true;
        const plan = readHomeSubscription(userId).catch(() => null);
        Promise.all([readHouseholds(), plan]).then(([result, currentPlan]) => {
            if (current) {
                setSubscription(currentPlan);
                setHouseholds(result);
                setProblem('');
            }
        }, error => {
            if (current) { setHouseholds(null); setProblem(errorMessage(error)); }
        });
        return () => { current = false; };
    }, [userId, version, session.access_token]);

    useEffect(() => {
        function refreshOnReturn() {
            if (document.visibilityState === 'visible') setVersion(value => value + 1);
        }
        document.addEventListener('visibilitychange', refreshOnReturn);
        return () => document.removeEventListener('visibilitychange', refreshOnReturn);
    }, []);

    useEffect(() => {
        let current = true;
        void supabase.from('users').select('fullName').eq('recordID', userId).maybeSingle().then(({ data, error }) => {
            if (current && !error) setProfileName(data?.fullName?.trim() ?? '');
        });
        return () => { current = false; };
    }, [userId]);

    const fullName = profileName || (typeof user_metadata.full_name === 'string' ? user_metadata.full_name.trim() : '');

    function rememberHousehold(id: string) {
        setSelected(id);
        localStorage.setItem(`simplehome.household.${userId}`, id);
    }

    const pro = hasProAccess(subscription);
    const availableHouseholds = pro ? households : households?.slice(0, 1);
    const canAddProperty = pro || households?.length === 0;
    const refreshSubscription = () => setVersion(value => value + 1);

    async function create(name: string) {
        if (!canAddProperty) throw new Error(additionalPropertyMessage);
        const id = await createHousehold(name);
        rememberHousehold(id);
        setVersion(value => value + 1);
    }

    async function signOut() {
        const { error } = await supabase.auth.signOut({ scope: 'local' });
        if (error) throw error;
    }

    const joinDialog = joining && <Dialog title="Join a household" close={() => setJoining(false)} label="Join household"
        submit={async form => {
            if (!canAddProperty) throw new Error(additionalPropertyMessage);
            rememberHousehold(await acceptInvite(field(form, 'code')));
            setVersion(value => value + 1);
        }}>
        <TextField label="Invite code" name="code" required autoFocus />
    </Dialog>;
    const household = availableHouseholds?.find(item => item.id === selected) ?? availableHouseholds?.[0];
    if (household && availableHouseholds) return <>
        <Workspace key={household.id} household={household} households={availableHouseholds}
            choose={id => { if (availableHouseholds.some(item => item.id === id)) rememberHousehold(id); }}
            create={create} email={email ?? ''} userId={userId} fullName={fullName}
            signOut={signOut} join={() => setJoining(true)} pro={pro} subscription={subscription}
            retryPlan={refreshSubscription} />
        {joinDialog}
    </>;

    return <AccountFrame title={households ? 'Set up your household' : 'Your households'}>
        {problem && <Alert severity="error">{problem}</Alert>}
        {households ? <Stack component="form" spacing={1.75} onSubmit={async event => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            setPending(true);
            try { await create(requiredText(form, 'name')); }
            catch (error) { setProblem(errorMessage(error)); }
            finally { setPending(false); }
        }}>
            <TextField label="Household name" name="name" required autoFocus placeholder="e.g. Our home" />
            <Button type="submit" variant="contained" loading={pending}>{pending ? 'Creating…' : 'Create household'}</Button>
            <Typography variant="body2" color="text.secondary">Joining someone else’s household? Ask its owner for an invite code.</Typography>
            <Button variant="outlined" onClick={() => setJoining(true)}>Join a household</Button>
        </Stack> : problem ? <Button variant="outlined" onClick={() => { setProblem(''); setVersion(value => value + 1); }}>Retry</Button>
            : <Progress label="Loading…" />}
        <Stack direction="row" gap={0.5} alignItems="center" flexWrap="wrap">
            <Button size="small" component={RouterLink} to="/backend-config">Backend settings</Button>
            {households && !isSelfHosted && pathname !== '/settings' &&
                <Button size="small" component={RouterLink} to="/settings">Subscription settings</Button>}
            <Button size="small" onClick={() => { void signOut().catch(error => setProblem(errorMessage(error))); }}>Sign out</Button>
        </Stack>
        {households && pathname === '/settings' && <SubscriptionSettings subscription={subscription} retry={refreshSubscription} />}
        {joinDialog}
    </AccountFrame>;
}

export default function App() {
    const [session, setSession] = useState<Session | null | undefined>(undefined);
    const { pathname } = useLocation();

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
        return () => subscription.unsubscribe();
    }, []);

    if (pathname === '/backend-config') return <BackendConfig session={session ?? null} />;
    if (session === undefined) return <AccountFrame title="simpleHome"><Progress label="Opening your workspace…" /></AccountFrame>;
    if (pathname === '/reset-password') return <AccountForm key="reset" mode="reset" session={session} />;
    if (!session) {
        if (pathname === '/signup') return <AccountForm key="signup" mode="signup" session={null} />;
        if (pathname === '/forgot-password') return <AccountForm key="forgot" mode="forgot" session={null} />;
        if (pathname === '/login') return <AccountForm key="login" mode="login" session={null} />;
        return <Navigate to="/login" replace />;
    }
    return <SignedIn key={session.user.id} session={session} />;
}
