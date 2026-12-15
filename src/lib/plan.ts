import { isSelfHosted, supabase } from './supabase';

export const homePricingUrl = 'https://simplesuite.dev/pricing#simplehome-pricing';
export const additionalPropertyMessage = 'Managing more than one property requires simpleHome Pro.';
const appKey = 'simplehome';

export type HomeSubscription = {
    state: 'free' | 'active' | 'trialing' | 'canceling' | 'payment_due' | 'self-hosted';
    periodEnd: string | null;
};

export async function readHomeSubscription(userId: string): Promise<HomeSubscription> {
    if (isSelfHosted) return { state: 'self-hosted', periodEnd: null };
    const { data, error } = await supabase.from('user_entitlements')
        .select('plan, status, current_period_end, cancel_at_period_end')
        .eq('user_id', userId).eq('app_key', appKey).maybeSingle();
    if (error) throw error;
    if (data?.plan === 'pro') {
        if (data.status === 'active' || data.status === 'trialing') {
            return { state: data.cancel_at_period_end ? 'canceling' : data.status, periodEnd: data.current_period_end };
        }
        if (data.status === 'past_due' || data.status === 'unpaid') {
            return { state: 'payment_due', periodEnd: null };
        }
    }
    return { state: 'free', periodEnd: null };
}

export function hasProAccess(subscription: HomeSubscription | null): boolean {
    return subscription !== null && subscription.state !== 'free' && subscription.state !== 'payment_due';
}

export async function openHomeBilling(action: 'upgrade' | 'manage'): Promise<void> {
    if (isSelfHosted) throw new Error('Billing is available on the SimpleSuite cloud service.');

    const upgrade = action === 'upgrade';
    const { data, error } = await supabase.functions.invoke(
        upgrade ? 'create-checkout-session' : 'create-billing-portal-session',
        { body: { appKey, plan: 'pro' } },
    );
    if (error) throw error;

    const expectedHost = upgrade ? 'checkout.stripe.com' : 'billing.stripe.com';
    const destination = typeof data?.url === 'string' && URL.canParse(data.url) ? new URL(data.url) : null;
    if (!destination || destination.protocol !== 'https:' || destination.hostname !== expectedHost
        || destination.port || destination.username || destination.password) {
        throw new Error('The billing service returned an invalid Stripe link.');
    }
    window.location.assign(destination.href);
}
