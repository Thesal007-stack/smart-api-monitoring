import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AcmeEmptyPanel } from "@/shared/components/acme-empty-panel";
import { formatCheckedAt, formatLatencyMs } from "@/shared/lib/format-monitoring";

function CheckOutcomeBadge({ success }: { success: boolean }) {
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
        OK
      </Badge>
    );
  }

  return <Badge variant="destructive">Fail</Badge>;
}

export type ServiceCheckRow = {
  id: string;
  success: boolean;
  responseTimeMs: number;
  checkedAt: string;
  statusCode?: number | null;
  errorMessage?: string | null;
};

type ServiceChecksTableProps = {
  checks: ServiceCheckRow[];
  caption: string;
};

export function ServiceChecksTable({ checks, caption }: ServiceChecksTableProps) {
  if (checks.length === 0) {
    return (
      <AcmeEmptyPanel
        className="py-8"
        title="No checks recorded"
        description="Results appear after the scheduler runs or you trigger a manual check from the API."
      />
    );
  }

  return (
    <div className="acme-card acme-table-wrap">
      <table className="acme-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Status</th>
            <th scope="col">Latency</th>
            <th scope="col">HTTP</th>
            <th scope="col">Checked</th>
            <th scope="col">Detail</th>
          </tr>
        </thead>
        <tbody>
          {checks.map((check) => (
            <tr key={check.id}>
              <td>
                <CheckOutcomeBadge success={check.success} />
              </td>
              <td className="tabular-nums text-sm">{formatLatencyMs(check.responseTimeMs)}</td>
              <td className="tabular-nums text-sm text-muted-foreground">
                {check.statusCode ?? "—"}
              </td>
              <td className="text-sm text-muted-foreground">
                <time dateTime={check.checkedAt}>{formatCheckedAt(check.checkedAt)}</time>
              </td>
              <td
                className="max-w-md truncate text-xs text-muted-foreground"
                title={check.errorMessage ?? undefined}
              >
                {check.success ? "—" : (check.errorMessage ?? "Check failed")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}