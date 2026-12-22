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
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-16 font-sans dark:bg-black">
      <main className="w-full max-w-md space-y-8">
        <div className="space-y-2 text-center">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            <Link href="/" className="hover:text-zinc-800 dark:hover:text-zinc-200">
              Smart API Monitoring
            </Link>
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-black dark:text-zinc-50">
            {title}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
        </div>
        {children}
        <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
          {alternate.prompt}{" "}
          <Link
            href={alternate.href}
            className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
          >
            {alternate.label}
          </Link>
        </p>
      </main>
    </div>
  );
}