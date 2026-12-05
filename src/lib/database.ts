// Supabase server/client integration will be added in the database milestone.
// Keep service-role secrets server-only. Never commit .env.local.
export const databaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
