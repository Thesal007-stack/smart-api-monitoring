import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ServiceProbeStatusBadgeProps = {
  success: boolean | null | undefined;
  isActive: boolean;
};

export function ServiceProbeStatusBadge({ success, isActive }: ServiceProbeStatusBadgeProps) {
  if (!isActive) {
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Paused
      </Badge>
    );
  }

  if (success == null) {
    return (
      <Badge variant="secondary" className="text-muted-foreground">
        No data
      </Badge>
    );
  }

  if (success) {
    return (
      <Badge
        variant="secondary"
        className={cn(
          "border-[color-mix(in_oklab,var(--acme-ok)_35%,transparent)]",
          "bg-[color-mix(in_oklab,var(--acme-ok)_18%,transparent)]",
          "text-[var(--acme-ok)]",
        )}
      >
        Healthy
      </Badge>
    );
  }

  return <Badge variant="destructive">Unhealthy</Badge>;
}