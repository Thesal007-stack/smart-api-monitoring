export function incidentDowntimeMs(startedAt, resolvedAt) {
    if (!resolvedAt) {
        return null;
    }
    return Math.max(0, resolvedAt.getTime() - startedAt.getTime());
}
//# sourceMappingURL=incident-duration.js.map