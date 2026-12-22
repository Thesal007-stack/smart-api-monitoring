"use client";

import { loginInputSchema } from "@acme/contracts";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getSafeRedirectPath } from "@/core/auth/safe-redirect";
import { setAccessToken } from "@/core/auth/auth-token";
import { useLogin } from "@/features/auth/hooks/use-login";
import { apolloErrorMessage, formatZodError } from "@/shared/lib/form-errors";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [login, { loading }] = useLogin();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const form = new FormData(event.currentTarget);
    const parsed = loginInputSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
    });
    if (!parsed.success) {
      setErrorMessage(formatZodError(parsed.error));
      return;
    }

    try {
      const { data } = await login({ variables: parsed.data });
      const payload = data?.login;
      if (!payload?.accessToken) {
        setErrorMessage("Login succeeded but no token was returned.");
        return;
      }
      setAccessToken(payload.accessToken);
      const redirectTo = getSafeRedirectPath(searchParams.get("redirect"));
      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      setErrorMessage(apolloErrorMessage(error));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage ? (
        <p className="acme-callout-error" role="alert">
          {errorMessage}
          {errorMessage === "Invalid email or password" &&
          process.env.NODE_ENV === "development" ? (
            <span className="mt-1 block opacity-90">
              Email looks correct; the password did not match Neon. Copy it from{" "}
              <code className="font-mono text-xs">apps/api/.env</code> or re-run{" "}
              <code className="font-mono text-xs">npm run seed:super-admins</code>.
            </span>
          ) : null}
        </p>
      ) : null}
      <div className="space-y-1.5">
        <label htmlFor="login-email" className="acme-label">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="acme-field"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="login-password" className="acme-label">
          Password
        </label>
        <div className="flex gap-2">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="off"
            required
            className="acme-field"
          />
        </div>
        <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-acme-muted">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
            className="size-3.5 rounded border-acme-surface-border accent-[var(--acme-accent)]"
          />
          Show password
        </label>
      </div>
      <button type="submit" disabled={loading} className="acme-btn-primary">
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}