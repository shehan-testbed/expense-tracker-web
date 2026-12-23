import { describe, expect, it } from 'vitest';
import { shiftMonth, today } from '../src/utils/dates';
import { formatMonth } from '../src/utils/format';

describe('dates', () => {
  it('shifts months across year boundaries', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2025-12', 1)).toBe('2026-01');
  });

  it('returns today as YYYY-MM-DD', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('formats months without shifting them by time zone', () => {
    expect(formatMonth('2026-03')).toContain('2026');
    expect(formatMonth('2026-01')).toContain('2026');
  });
});
