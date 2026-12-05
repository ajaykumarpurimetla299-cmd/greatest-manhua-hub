import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/LogoutButton";

// Allow this authenticated route to use blocking navigation.
export const instant = false;

export default async function LibraryPage() {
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
    <main className="library-page">
      <section className="library-header">
        <div>
          <h1>My Library</h1>
          <p>Welcome back, {username}!</p>
          <p className="library-email">{user.email}</p>
        </div>
        <LogoutButton />
      </section>

      <section className="library-empty">
        <h2>Your reading library is ready!</h2>
        <p>Your favourite manhua and reading progress will appear here.</p>
        <a href="/">Explore Manhua</a>
      </section>
    </main>
  );
}
