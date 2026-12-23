import { Suspense } from "react";
import { IncidentsList } from "@/features/incidents/components/incidents-list";
import { IncidentsTableSkeleton } from "@/shared/components/loading-skeletons";

export const instant = false;

export default function IncidentsPage() {
  return (
    <Suspense fallback={<IncidentsTableSkeleton />}>
      <IncidentsList />
    </Suspense>
  );
}