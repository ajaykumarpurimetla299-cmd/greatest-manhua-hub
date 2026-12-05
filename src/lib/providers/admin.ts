
import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function getAdminUser() {
  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  // Fail closed if no administrator is configured.
  if (adminEmails.length === 0) {
    return null;
  }

  const supabase = await createClient();

  // Verify the actual authenticated user with Supabase.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user?.email) {
    return null;
  }

  const authenticatedEmail = user.email.toLowerCase();

  if (!adminEmails.includes(authenticatedEmail)) {
    return null;
  }

  return user;
}

export async function isAdmin(): Promise<boolean> {
  const user = await getAdminUser();
  return user !== null;
}
