/** Whether a service's next probe should run (never checked or interval elapsed). */
export function isMonitoringCheckDue(
  intervalSeconds: number,
  lastCheckedAt: Date | null | undefined,
  now: Date,
): boolean {
  if (!lastCheckedAt) {
    return true;
  }
  const elapsedMs = now.getTime() - lastCheckedAt.getTime();
  return elapsedMs >= intervalSeconds * 1000;
}