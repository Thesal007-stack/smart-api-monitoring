import { registerEnumType } from '@nestjs/graphql';
export var StatsPeriod;
(function (StatsPeriod) {
    StatsPeriod["HOURS_24"] = "HOURS_24";
    StatsPeriod["DAYS_7"] = "DAYS_7";
})(StatsPeriod || (StatsPeriod = {}));
registerEnumType(StatsPeriod, {
    name: 'StatsPeriod',
    description: 'Rolling window for latency aggregates',
});
const MS_PER_HOUR = 60 * 60 * 1000;
export function statsPeriodToDurationMs(period) {
    switch (period) {
        case StatsPeriod.HOURS_24:
            return 24 * MS_PER_HOUR;
        case StatsPeriod.DAYS_7:
            return 7 * 24 * MS_PER_HOUR;
        default:
            return 24 * MS_PER_HOUR;
    }
}
//# sourceMappingURL=stats-period.enum.js.map