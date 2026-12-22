import { registerEnumType } from '@nestjs/graphql';

export enum StatsPeriod {
  HOURS_24 = 'HOURS_24',
  DAYS_7 = 'DAYS_7',
}

registerEnumType(StatsPeriod, {
  name: 'StatsPeriod',
  description: 'Rolling window for latency aggregates',
});

const MS_PER_HOUR = 60 * 60 * 1000;

export function statsPeriodToDurationMs(period: StatsPeriod): number {
  switch (period) {
    case StatsPeriod.HOURS_24:
      return 24 * MS_PER_HOUR;
    case StatsPeriod.DAYS_7:
      return 7 * 24 * MS_PER_HOUR;
    default:
      return 24 * MS_PER_HOUR;
  }
}