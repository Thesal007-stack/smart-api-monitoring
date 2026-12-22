"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { resetApolloClient } from "@/core/api/apollo.client";
import { AUTH_CHANGED_EVENT, clearAccessToken, hasAccessToken } from "@/core/auth/auth-token";

const linkClass =
  "text-sm font-medium text-acme-muted underline-offset-4 hover:text-foreground hover:underline";

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const inDashboard = pathname?.startsWith("/dashboard");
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
    await resetApolloClient();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-[var(--acme-surface-border)] bg-[color-mix(in_oklab,var(--acme-bg-elevated)_80%,transparent)] px-6 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <Link href="/" className="font-mono text-xs font-medium tracking-widest text-acme-accent uppercase">
          Acme watch
        </Link>
        <nav className="flex flex-wrap items-center gap-4" aria-label="Account">
          {signedIn && inDashboard ? (
            <span className="font-mono text-[0.65rem] tracking-widest text-acme-muted uppercase">
              Console
            </span>
          ) : null}
          {signedIn && !inDashboard ? (
            <>
              <Link href="/dashboard" className={linkClass}>
                Dashboard
              </Link>
              <button type="button" onClick={() => void handleLogout()} className={linkClass}>
                Log out
              </button>
            </>
          ) : null}
          {!signedIn ? (
            <>
              <Link href="/login" className={linkClass}>
                Sign in
              </Link>
              <Link href="/register" className={linkClass}>
                Register
              </Link>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}