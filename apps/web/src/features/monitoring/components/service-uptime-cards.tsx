import { cn } from "@/lib/utils";
import { formatUptimePercent } from "@/shared/lib/format-monitoring";

type ServiceUptimeCardsProps = {
  uptime24h: number | null | undefined;
  uptime7d: number | null | undefined;
};

type UptimeCardProps = {
  windowLabel: string;
  value: number | null | undefined;
};

function uptimeTone(value: number | null | undefined): string {
  if (value == null) {
    return "text-muted-foreground";
  }
  if (value >= 99) {
    return "text-[var(--acme-ok)]";
  }
  if (value >= 95) {
    return "text-[var(--acme-warn)]";
  }
  return "text-[var(--acme-danger)]";
}

function UptimeCard({ windowLabel, value }: UptimeCardProps) {
  const formatted = formatUptimePercent(value);
  return (
    <div className="acme-card flex flex-col gap-2 p-4">
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-acme-muted">
        Rolling {windowLabel}
      </p>
      <p
        className={cn("font-display text-3xl font-semibold tabular-nums tracking-tight", uptimeTone(value))}
      >
        {formatted}
      </p>
      <p className="text-xs text-muted-foreground">
        {value == null ? "No checks in this window yet." : "Share of successful probes"}
      </p>
    </div>
  );
}

export function ServiceUptimeCards({ uptime24h, uptime7d }: ServiceUptimeCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <UptimeCard windowLabel="24h" value={uptime24h} />
      <UptimeCard windowLabel="7d" value={uptime7d} />
    </div>
  );
}