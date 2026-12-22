import { HealthStatus } from "@/features/health/components/health-status";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-16 font-sans dark:bg-black">
      <main className="w-full max-w-lg space-y-6">
        <div className="space-y-2 text-center sm:text-left">
          <h1 className="text-2xl font-semibold tracking-tight text-black dark:text-zinc-50">
            Smart API Monitoring
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            GraphQL health check via <code className="font-mono text-sm">/api/graphql</code>
          </p>
        </div>
        <HealthStatus />
      </main>
    </div>
  );
}