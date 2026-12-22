"use client";

import { registerInputSchema } from "@acme/contracts";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { setAccessToken } from "@/core/auth/auth-token";
import { useRegister } from "@/features/auth/hooks/use-register";
import { apolloErrorMessage, formatZodError } from "@/shared/lib/form-errors";

export function RegisterForm() {
  const router = useRouter();
  const [register, { loading }] = useRegister();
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
        <p className="acme-callout-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
      <div className="space-y-1.5">
        <label htmlFor="register-email" className="acme-label">
          Email
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="acme-field"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="register-password" className="acme-label">
          Password
        </label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className="acme-field"
        />
        <p className="text-xs text-acme-muted">
          At least 8 characters with uppercase, lowercase, and a number.
        </p>
      </div>
      <button type="submit" disabled={loading} className="acme-btn-primary">
        {loading ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}