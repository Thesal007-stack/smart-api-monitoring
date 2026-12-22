"use client";

import { loginInputSchema } from "@acme/contracts";
import { useMutation } from "@apollo/client/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LOGIN_MUTATION, type LoginMutation } from "@/graphql/auth";
import { setAccessToken } from "@/lib/auth-token";
import { apolloErrorMessage, formatZodError } from "@/lib/form-errors";
import { getSafeRedirectPath } from "@/lib/safe-redirect";

const fieldClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";

const buttonClass =
  "w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [login, { loading }] = useMutation<LoginMutation>(LOGIN_MUTATION);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
          role="alert"
        >
          {errorMessage}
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
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={fieldClass}
        />
      </div>
      <button type="submit" disabled={loading} className={buttonClass}>
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}