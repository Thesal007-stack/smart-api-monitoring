export type MonitoringResultsCursor = {
    checkedAt: Date;
    id: string;
};
export declare function encodeMonitoringResultsCursor(cursor: MonitoringResultsCursor): string;
export declare function decodeMonitoringResultsCursor(encoded: string): MonitoringResultsCursor;
