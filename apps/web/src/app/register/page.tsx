import { AuthPageShell } from "@/features/auth/components/auth-page-shell";
import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <AuthPageShell
      title="Create account"
      description="Register to monitor your APIs."
      alternate={{
        prompt: "Already registered?",
        href: "/login",
        label: "Sign in",
      }}
    >
      <RegisterForm />
    </AuthPageShell>
  );
}