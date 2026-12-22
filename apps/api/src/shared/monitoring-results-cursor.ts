import { BadRequestException } from '@nestjs/common';

const CURSOR_SEPARATOR = '|';

export type MonitoringResultsCursor = {
  checkedAt: Date;
  id: string;
};

export function encodeMonitoringResultsCursor(cursor: MonitoringResultsCursor): string {
  return Buffer.from(
    `${cursor.checkedAt.toISOString()}${CURSOR_SEPARATOR}${cursor.id}`,
    'utf8',
  ).toString('base64url');
}

export function decodeMonitoringResultsCursor(encoded: string): MonitoringResultsCursor {
  let raw: string;
  try {
    raw = Buffer.from(encoded, 'base64url').toString('utf8');
  } catch {
    throw new BadRequestException('Invalid monitoring results cursor');
  }

  const separatorIndex = raw.lastIndexOf(CURSOR_SEPARATOR);
  if (separatorIndex === -1) {
    throw new BadRequestException('Invalid monitoring results cursor');
  }

  const checkedAt = new Date(raw.slice(0, separatorIndex));
  const id = raw.slice(separatorIndex + CURSOR_SEPARATOR.length);
  if (!id || Number.isNaN(checkedAt.getTime())) {
    throw new BadRequestException('Invalid monitoring results cursor');
  }

  return { checkedAt, id };
}