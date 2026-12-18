import WorkspacePremiumOutlined from '@mui/icons-material/WorkspacePremiumOutlined';
import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { homePricingUrl, openHomeBilling, type HomeSubscription } from '../lib/plan';
import { SectionHeading, Surface } from '../ui/components';
import { errorMessage } from './data';

const labels = {
    free: { label: 'Free', color: 'default' },
    active: { label: 'Pro', color: 'success' },
    trialing: { label: 'Trial', color: 'info' },
    canceling: { label: 'Canceling', color: 'warning' },
    payment_due: { label: 'Payment due', color: 'warning' },
    'self-hosted': { label: 'Self-hosted', color: 'default' },
} as const;

export function SubscriptionSettings({ subscription, retry }: {
    subscription: HomeSubscription | null;
    retry: () => void;
}) {
    const [pending, setPending] = useState(false);
    const [problem, setProblem] = useState('');
    const state = subscription?.state;
    const upgrade = state === 'free';
    const canOpenBilling = state && state !== 'self-hosted';
    const periodEnd = subscription?.periodEnd ? new Date(subscription.periodEnd) : null;
    const endsOn = periodEnd && !Number.isNaN(periodEnd.getTime()) ? periodEnd.toLocaleDateString() : null;

    async function openBilling() {
        setPending(true);
        setProblem('');
        try { await openHomeBilling(upgrade ? 'upgrade' : 'manage'); }
        catch (error) { setProblem(errorMessage(error)); }
        finally { setPending(false); }
    }

    return <Surface component="section" id="subscription" sx={{
        scrollMarginTop: 'calc(var(--workspace-top-offset, env(safe-area-inset-top, 0px)) + 16px)',
    }}>
        <Stack spacing={1.25}>
            <SectionHeading title="Subscription" icon={<WorkspacePremiumOutlined fontSize="small" />}>
                {state && <Chip size="small" variant={upgrade || state === 'self-hosted' ? 'outlined' : 'filled'} {...labels[state]} />}
            </SectionHeading>
            {!state && <Alert severity="warning" action={<Button color="inherit" onClick={retry}>Retry</Button>}>
                Could not verify your subscription.
            </Alert>}
            {upgrade && <Typography variant="body2" color="text.secondary">
                Pro is $5/month and includes property sharing, multiple properties, and reporting across them.
            </Typography>}
            {state === 'self-hosted' && <Typography variant="body2" color="text.secondary">
                All features are available on your self-hosted backend.
            </Typography>}
            {state === 'canceling' && <Alert severity="info">
                {endsOn ? `Your Pro access ends on ${endsOn}.` : 'Your Pro access ends after the current billing period.'}
            </Alert>}
            {state === 'trialing' && endsOn && <Typography variant="body2" color="text.secondary">Trial ends on {endsOn}.</Typography>}
            {state === 'payment_due' && <Alert severity="warning">Update your payment method to restore Pro access.</Alert>}
            {canOpenBilling && <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap' }}>
                <Button variant={upgrade ? 'contained' : 'outlined'} loading={pending} onClick={openBilling}>
                    {upgrade ? 'Upgrade to Pro' : 'Manage subscription'}
                </Button>
                {upgrade && <Button href={homePricingUrl}>Compare plans</Button>}
            </Stack>}
            {problem && <Alert severity="error">{problem}</Alert>}
        </Stack>
    </Surface>;
}
