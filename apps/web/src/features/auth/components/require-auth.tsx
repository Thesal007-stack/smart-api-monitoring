"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AUTH_CHANGED_EVENT, hasAccessToken } from "@/core/auth/auth-token";

type RequireAuthProps = {
  children: ReactNode;
};

/**
 * Protects dashboard routes when the access token lives in localStorage
 * (no server-readable session cookie in v1).
 */
export function RequireAuth({ children }: RequireAuthProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<"checking" | "allowed" | "denied">("checking");

  useEffect(() => {
    const verify = () => {
      if (hasAccessToken()) {
        setStatus("allowed");
        return;
      }
      setStatus("denied");
      const loginUrl = `/login?redirect=${encodeURIComponent(pathname)}`;
      router.replace(loginUrl);
    };

    verify();
    window.addEventListener(AUTH_CHANGED_EVENT, verify);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, verify);
  }, [pathname, router]);

  if (status !== "allowed") {
    return (
      <div className="flex flex-1 items-center justify-center px-6 py-16">
        <p className="text-sm text-zinc-600 dark:text-zinc-400" role="status">
          {status === "checking" ? "Checking session…" : "Redirecting to sign in…"}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}