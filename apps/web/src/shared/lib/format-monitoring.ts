/** Display latency from a probe result (milliseconds). */
export function formatLatencyMs(ms: number | null | undefined): string {
  if (ms == null) {
    return "—";
  }
  return `${ms} ms`;
}

/** Rolling-window uptime from successful / total checks. */
export function formatUptimePercent(value: number | null | undefined): string {
  if (value == null) {
    return "—";
  }
  return `${value.toFixed(2)}%`;
}

/** ISO check timestamp for table display (locale-aware). */
export function formatCheckedAt(iso: string | null | undefined): string {
  if (!iso) {
    return "—";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}