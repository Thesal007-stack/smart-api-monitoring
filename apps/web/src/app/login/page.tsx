import { Suspense } from "react";
import { AuthPageShell } from "@/features/auth/components/auth-page-shell";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <AuthPageShell
      title="Sign in"
      description="Use your account email and password."
      alternate={{
        prompt: "No account yet?",
        href: "/register",
        label: "Create one",
      }}
    >
      <Suspense
        fallback={
          <p className="text-center text-sm text-zinc-600 dark:text-zinc-400" role="status">
            Loading form…
          </p>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthPageShell>
  );
}