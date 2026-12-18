import { createClient } from "@supabase/supabase-js";
import { validateBackendKey, validateBackendUrl } from "./backendConfig";

declare global {
    interface Window {
        __SUPABASE_CONFIG__?: { url: string; key: string };
    }
}

const PRODUCTION_URL = "https://psdmjjcvaxejxktqwdcm.supabase.co";
const PRODUCTION_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzZG1qamN2YXhlanhrdHF3ZGNtIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzAzMzA0ODMsImV4cCI6MTk4NTkwNjQ4M30.7Uqw2v3Ny5FvPBRBbbvtcUxJj_ReNDjRBUn6cWlal_o";

/**
 * Config resolution priority:
 * 1. window.__SUPABASE_CONFIG__ (set via public/config.js for self-hosted deployments)
 * 2. localStorage 'supabaseCustomConfig' (per-user runtime override)
 * 3. VITE_SUPABASE_URL / VITE_SUPABASE_KEY env vars (build-time)
 * 4. Hardcoded production defaults
 */
function getSupabaseConfig(): { url: string; key: string; source: 'runtime' | 'custom' | 'default' } {
    // 1. Self-hosted global config (config.js loaded before the app bundle)
    if (window.__SUPABASE_CONFIG__?.url && window.__SUPABASE_CONFIG__?.key) {
        return { ...window.__SUPABASE_CONFIG__, source: 'runtime' };
    }

    // 2. Per-user localStorage override
    const customConfig = localStorage.getItem('supabaseCustomConfig');
    if (customConfig) {
        try {
            const parsed = JSON.parse(customConfig);
            const url = validateBackendUrl(String(parsed?.url ?? ''));
            const key = validateBackendKey(String(parsed?.key ?? ''));
            if (url.valid && key.valid) return { url: url.url, key: key.key, source: 'custom' };
        } catch {
            // Fall through to removal below
        }
        // Ignore and drop a stored value that fails validation.
        localStorage.removeItem('supabaseCustomConfig');
    }

    // 3. Build-time env vars, 4. Production defaults
    return {
        url: import.meta.env.VITE_SUPABASE_URL || PRODUCTION_URL,
        key: import.meta.env.VITE_SUPABASE_KEY || PRODUCTION_KEY,
        source: 'default',
    };
}

const { url: SUPABASE_URL, key: SUPABASE_KEY, source } = getSupabaseConfig();
export const hasRuntimeConfig = source === 'runtime';
export const hasCustomBackend = source === 'custom';
export const isSelfHosted = new URL(SUPABASE_URL).origin !== PRODUCTION_URL;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export function backendConfigChanged() {
    const { url, key } = getSupabaseConfig();
    return url !== SUPABASE_URL || key !== SUPABASE_KEY;
}

export function saveBackend(url: string, key: string) {
    const checkedUrl = validateBackendUrl(url);
    if (!checkedUrl.valid) throw new Error(checkedUrl.error);
    const checkedKey = validateBackendKey(key);
    if (!checkedKey.valid) throw new Error(checkedKey.error);
    localStorage.setItem('supabaseCustomConfig', JSON.stringify({ url: checkedUrl.url, key: checkedKey.key }));
}

export function resetBackend() {
    localStorage.removeItem('supabaseCustomConfig');
}

export { supabase, SUPABASE_URL, SUPABASE_KEY };
