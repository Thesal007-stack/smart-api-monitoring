export function isMonitoringCheckDue(intervalSeconds, lastCheckedAt, now) {
    if (!lastCheckedAt) {
        return true;
    }
    const elapsedMs = now.getTime() - lastCheckedAt.getTime();
    return elapsedMs >= intervalSeconds * 1000;
}
//# sourceMappingURL=monitoring-due.util.js.map