import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/LogoutButton";

export const instant = false;

export default async function ProfilePage() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const username =
    user.user_metadata?.username ||
    user.email?.split("@")[0] ||
    "Reader";

  return (
    <main className="profile-page">
      <section className="profile-card">
        <div className="profile-avatar">
          {username.charAt(0).toUpperCase()}
        </div>

        <h1>{username}</h1>
        <p className="profile-email">{user.email}</p>

        <div className="profile-details">
          <div>
            <span>Username</span>
            <strong>{username}</strong>
          </div>

          <div>
            <span>Email address</span>
            <strong>{user.email}</strong>
          </div>

          <div>
            <span>Account created</span>
            <strong>
              {new Date(user.created_at).toLocaleDateString()}
            </strong>
          </div>
        </div>

        <LogoutButton />
      </section>
    </main>
  );
}
