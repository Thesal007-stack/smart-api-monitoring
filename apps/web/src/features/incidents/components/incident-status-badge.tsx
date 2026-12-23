import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { IncidentStatus } from "@/gql/graphql";

export function IncidentStatusBadge({ status }: { status: IncidentStatus }) {
  if (status === IncidentStatus.Open) {
    return <Badge variant="destructive">Open</Badge>;
  }

  return (
    <Badge
      variant="secondary"
      className={cn(
        "border-[color-mix(in_oklab,var(--acme-ok)_35%,transparent)]",
        "bg-[color-mix(in_oklab,var(--acme-ok)_18%,transparent)]",
        "text-[var(--acme-ok)]",
      )}
    >
      Resolved
    </Badge>
  );
}