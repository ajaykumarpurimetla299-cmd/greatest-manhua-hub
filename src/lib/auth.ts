// Authentication integration placeholder. Do not store raw passwords in this app.
export function isAuthenticationConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
