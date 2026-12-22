import Link from "next/link";
import { CreateServiceForm } from "@/features/services/components/create-service-form";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";

export const instant = false;

export default function NewServicePage() {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <Link href="/dashboard/services" className="acme-back-link">
        ← Services
      </Link>
      <DashboardPageHeader
        title="Register a service"
        description="Add a REST or GraphQL endpoint to monitor on a schedule."
      />
      <CreateServiceForm />
    </div>
  );
}