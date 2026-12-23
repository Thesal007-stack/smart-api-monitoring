"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { resetApolloClient } from "@/core/api/apollo.client";
import { AUTH_CHANGED_EVENT, clearAccessToken, hasAccessToken } from "@/core/auth/auth-token";
import { useIncidentUpdatedSubscription } from "@/features/realtime/hooks/use-incident-updated-subscription";
import { useServiceStatusSubscription } from "@/features/realtime/hooks/use-service-status-subscription";
import { serviceIdFromDashboardPath } from "@/features/realtime/lib/detail-service-id";

type NavItem = {
  href: string;
  label: string;
  hint: string;
  match: (pathname: string) => boolean;
};

const NAV: NavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    hint: "01",
    match: (p) => p === "/dashboard",
  },
  {
    href: "/dashboard/services",
    label: "Services",
    hint: "02",
    match: (p) => p.startsWith("/dashboard/services"),
  },
  {
    href: "/dashboard/incidents",
    label: "Incidents",
    hint: "03",
    match: (p) => p.startsWith("/dashboard/incidents"),
  },
];

function navClass(active: boolean) {
  return active ? "acme-nav-link acme-nav-link--active" : "acme-nav-link";
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const detailServiceId = useMemo(
    () => serviceIdFromDashboardPath(pathname),
    [pathname],
  );

  useServiceStatusSubscription({ serviceId: detailServiceId });
  useIncidentUpdatedSubscription();

  useEffect(() => {
    const sync = () => setSignedIn(hasAccessToken());
    sync();
    window.addEventListener(AUTH_CHANGED_EVENT, sync);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, sync);
  }, []);

  async function handleLogout() {
    clearAccessToken();
    setSignedIn(false);
    await resetApolloClient();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="acme-dashboard">
      <div className="acme-dashboard__backdrop" aria-hidden />
      <aside className="acme-dashboard__aside">
        <div>
          <p className="acme-eyebrow">Control room</p>
          <p className="mt-1 text-sm font-medium text-foreground">Monitoring console</p>
        </div>
        <nav className="acme-dashboard__nav" aria-label="Dashboard">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={navClass(item.match(pathname ?? ""))}
            >
              <span className="acme-nav-link__mono">{item.hint}</span>
              {item.label}
            </Link>
          ))}
          <Link
            href="/dashboard/services/new"
            className="acme-nav-link mt-0 md:mt-2 border border-dashed border-[var(--acme-surface-border)]"
          >
            <span className="acme-nav-link__mono">+</span>
            Register API
          </Link>
        </nav>
        <div className="mt-auto hidden flex-col gap-2 pt-4 md:flex">
          {signedIn ? (
            <button type="button" onClick={() => void handleLogout()} className="acme-btn-ghost">
              Sign out
            </button>
          ) : null}
        </div>
      </aside>
      <div className="acme-dashboard__main">
        <div className="acme-dashboard__content acme-stagger">{children}</div>
      </div>
    </div>
  );
}