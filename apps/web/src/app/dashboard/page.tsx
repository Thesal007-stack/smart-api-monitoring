import { DashboardHome } from "@/features/dashboard/components/dashboard-home";

export const instant = false;

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 px-6 py-12 font-sans dark:bg-black">
      <main className="mx-auto w-full max-w-5xl">
        <DashboardHome />
      </main>
    </div>
  );
}