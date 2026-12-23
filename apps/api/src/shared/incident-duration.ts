/** Wall-clock downtime in milliseconds for a resolved incident. */
export function incidentDowntimeMs(
  startedAt: Date,
  resolvedAt: Date | null,
): number | null {
  if (!resolvedAt) {
    return null;
  }
  return Math.max(0, resolvedAt.getTime() - startedAt.getTime());
}