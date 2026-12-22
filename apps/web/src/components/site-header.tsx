"use client";

import { useApolloClient } from "@apollo/client/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AUTH_CHANGED_EVENT, clearAccessToken, hasAccessToken } from "@/lib/auth-token";

const linkClass =
  "text-sm font-medium text-zinc-700 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-300 dark:hover:text-zinc-100";

export function SiteHeader() {
  const router = useRouter();
  const client = useApolloClient();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const syncSignedIn = () => setSignedIn(hasAccessToken());
    syncSignedIn();
    window.addEventListener(AUTH_CHANGED_EVENT, syncSignedIn);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, syncSignedIn);
  }, []);

  async function handleLogout() {
    clearAccessToken();
    setSignedIn(false);
    await client.clearStore();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-zinc-200 bg-white/80 px-6 py-3 backdrop-blur dark:border-zinc-800 dark:bg-black/80">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <Link href="/" className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Smart API Monitoring
        </Link>
        <nav className="flex flex-wrap items-center gap-4" aria-label="Account">
          {signedIn ? (
            <>
              <Link href="/dashboard" className={linkClass}>
                Dashboard
              </Link>
              <button type="button" onClick={() => void handleLogout()} className={linkClass}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={linkClass}>
                Sign in
              </Link>
              <Link href="/register" className={linkClass}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}