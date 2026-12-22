import Link from "next/link";
import type { ReactNode } from "react";

type AuthPageShellProps = {
  title: string;
  description: string;
  alternate: { href: string; label: string; prompt: string };
  children: ReactNode;
};

export function AuthPageShell({
  title,
  description,
  alternate,
  children,
}: AuthPageShellProps) {
  return (
    <div className="acme-scene">
      <div className="acme-scene__backdrop" aria-hidden />
      <main className="acme-panel acme-stagger">
        <header className="space-y-3 text-center">
          <p className="acme-eyebrow">
            <Link href="/" className="acme-link no-underline hover:underline">
              Acme · API watch
            </Link>
          </p>
          <h1 className="acme-title">{title}</h1>
          <p className="text-sm leading-relaxed text-acme-muted">{description}</p>
        </header>
        <div className="mt-8">{children}</div>
        <p className="mt-8 text-center text-sm text-acme-muted">
          {alternate.prompt}{" "}
          <Link href={alternate.href} className="acme-link">
            {alternate.label}
          </Link>
        </p>
      </main>
    </div>
  );
}