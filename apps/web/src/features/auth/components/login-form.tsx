"use client";

import { loginInputSchema } from "@acme/contracts";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getSafeRedirectPath } from "@/core/auth/safe-redirect";
import { setAccessToken } from "@/core/auth/auth-token";
import { useLogin } from "@/features/auth/hooks/use-login";
import { apolloErrorMessage, formatZodError } from "@/shared/lib/form-errors";

const fieldClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";

const buttonClass =
  "w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white";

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
      {process.env.NODE_ENV === "development" ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          Seed admins: <code className="text-xs">superadmin1@acme.local</code> …{" "}
          <code className="text-xs">superadmin4@acme.local</code> — same password for all. It must match{" "}
          <code className="text-xs">SEED_SUPER_ADMIN_PASSWORD</code> in{" "}
          <code className="text-xs">apps/api/.env</code> (that is the <strong>password</strong>, not
          the email). Browsers often autofill an old password—use &quot;Show password&quot; or Incognito.
        </p>
      ) : null}
      {errorMessage ? (
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
          role="alert"
        >
          {errorMessage}
          {errorMessage === "Invalid email or password" &&
          process.env.NODE_ENV === "development" ? (
            <span className="mt-1 block text-red-700 dark:text-red-300">
              Email looks correct; the password did not match Neon. Copy it from{" "}
              <code className="text-xs">apps/api/.env</code> or re-run{" "}
              <code className="text-xs">npm run seed:super-admins</code>.
            </span>
          ) : null}
        </p>
      ) : null}
      <div className="space-y-1.5">
        <label htmlFor="login-email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={fieldClass}
        />
      </div>
      <div className="space-y-1.5">
        <label
          htmlFor="login-password"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Password
        </label>
        <div className="flex gap-2">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="off"
            required
            className={fieldClass}
          />
        </div>
        <label className="mt-2 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
            className="rounded border-zinc-300"
          />
          Show password
        </label>
      </div>
      <button type="submit" disabled={loading} className={buttonClass}>
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}