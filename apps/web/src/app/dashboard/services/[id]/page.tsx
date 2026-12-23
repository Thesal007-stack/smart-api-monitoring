import Link from "next/link";
import { ServiceDetailView } from "@/features/services/components/service-detail-view";

export const instant = false;

export default async function ServiceDetailPage({
  params,
}: PageProps<"/dashboard/services/[id]">) {
  const { id } = await params;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <Link href="/dashboard/services" className="acme-back-link">
        ← Services
      </Link>
      <ServiceDetailView serviceId={id} />
    </div>
  );
}