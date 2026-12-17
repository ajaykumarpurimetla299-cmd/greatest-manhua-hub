
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const publicLinks = [
  { name: "Home", href: "/" },
  { name: "Discover", href: "/discover" },
  { name: "Latest", href: "/latest" },
  { name: "Popular", href: "/popular" },
  { name: "Genres", href: "/genres" },
];

const privateLinks = [
  { name: "Library", href: "/library" },
  { name: "Profile", href: "/profile" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    async function checkUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (mounted) {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    }

    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      setLoggingOut(false);
      return;
    }

    setUser(null);
    router.replace("/");
    router.refresh();
  }

  const navLinks = user
    ? [...publicLinks, ...privateLinks]
    : publicLinks;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="brand">
          <span className="brand-icon">M</span>
          <span>
            Greatest <strong>Manhua Hub</strong>
          </span>
        </Link>

        <nav className="nav-links">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${
                pathname === link.href ||
                (link.href !== "/" &&
                  pathname.startsWith(link.href + "/"))
                  ? "active"
                  : ""
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <Link href="/search" className="nav-search">
            Search
          </Link>

          {!loading &&
            (user ? (
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="nav-login"
              >
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            ) : (
              <>
                <Link href="/login" className="nav-login">
                  Login
                </Link>

                <Link href="/register" className="nav-register">
                  Sign Up
                </Link>
              </>
            ))}
        </div>
      </div>
    </header>
  );
}
