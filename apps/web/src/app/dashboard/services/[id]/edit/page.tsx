import Link from "next/link";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";
import { EditServiceView } from "@/features/services/components/edit-service-view";

export const instant = false;

export default async function EditServicePage({
  params,
}: PageProps<"/dashboard/services/[id]/edit">) {
  const { id } = await params;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <Link href="/dashboard/services" className="acme-back-link">
        ← Services
      </Link>
      <DashboardPageHeader
        title="Edit service"
        description="Update probe settings, schedule, or pause monitoring."
      />
      <EditServiceView serviceId={id} />
    </div>
  );
}