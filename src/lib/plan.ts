import { isSelfHosted, supabase } from './supabase';

export const homePricingUrl = 'https://simplesuite.dev/pricing#simplehome-pricing';
export const additionalPropertyMessage = 'Managing more than one property requires simpleHome Pro.';

export async function readHomePro(): Promise<boolean> {
    if (isSelfHosted) return true;
    const { data, error } = await supabase.rpc('home_has_pro');
    if (error) throw error;
    return data === true;
}
