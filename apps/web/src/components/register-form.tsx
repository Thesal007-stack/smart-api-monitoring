"use client";

import { registerInputSchema } from "@acme/contracts";
import { useMutation } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { REGISTER_MUTATION, type RegisterMutation } from "@/graphql/auth";
import { setAccessToken } from "@/lib/auth-token";
import { apolloErrorMessage, formatZodError } from "@/lib/form-errors";

const fieldClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";

const buttonClass =
  "w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white";

export function RegisterForm() {
  const router = useRouter();
  const [register, { loading }] = useMutation<RegisterMutation>(REGISTER_MUTATION);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const form = new FormData(event.currentTarget);
    const parsed = registerInputSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
    });
    if (!parsed.success) {
      setErrorMessage(formatZodError(parsed.error));
      return;
    }

    try {
      const { data } = await register({ variables: parsed.data });
      const payload = data?.register;
      if (!payload?.accessToken) {
        setErrorMessage("Registration succeeded but no token was returned.");
        return;
      }
      setAccessToken(payload.accessToken);
      router.push("/dashboard");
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
        <label
          htmlFor="register-email"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Email
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={fieldClass}
        />
      </div>
      <div className="space-y-1.5">
        <label
          htmlFor="register-password"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Password
        </label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className={fieldClass}
        />
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          At least 8 characters with uppercase, lowercase, and a number.
        </p>
      </div>
      <button type="submit" disabled={loading} className={buttonClass}>
        {loading ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}