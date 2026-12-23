import { describe, expect, it } from 'vitest';
import {
  formatIncidentOpenedMessage,
  formatIncidentResolvedMessage,
} from './telegram-incident-messages.js';

describe('telegram incident messages', () => {
  const service = { name: 'Payments API', url: 'https://api.example.com/health' };

  it('formats opened incidents with optional error text', () => {
    const text = formatIncidentOpenedMessage(service, { lastErrorMessage: 'timeout' });
    expect(text).toContain('Incident opened');
    expect(text).toContain('Payments API');
    expect(text).toContain('timeout');
  });

  it('formats resolved incidents with downtime', () => {
    const startedAt = new Date('2026-01-01T12:00:00.000Z');
    const resolvedAt = new Date('2026-01-01T12:05:00.000Z');
    const text = formatIncidentResolvedMessage(service, { startedAt, resolvedAt });
    expect(text).toContain('Incident resolved');
    expect(text).toContain('5m');
  });
});