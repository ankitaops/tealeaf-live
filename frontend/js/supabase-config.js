// Shared Supabase configuration for both Main Website (frontend/) and Admin Panel (admin/)
const SUPABASE_URL = 'https://opitvvdzkgjhnzdjilsk.supabase.co';
const SUPABASE_KEY = 'sb_publishable_j1huHMcGUzEfBeJqyzag9w_ovB0mxLR';

if (typeof window.supabase === 'undefined' || !window.supabase.createClient) {
    console.error('Supabase JS library not loaded. Make sure @supabase/supabase-js@2 CDN script is included before supabase-config.js.');
} else {
    window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}
