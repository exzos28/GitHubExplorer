import { formatCompactNumber, formatRelativeDate } from './formatters';

describe('formatCompactNumber', () => {
  it('formats small numbers as-is', () => {
    expect(formatCompactNumber(42)).toBe('42');
  });

  it('formats thousands with a K suffix', () => {
    expect(formatCompactNumber(1200)).toBe('1.2K');
  });

  it('formats millions with an M suffix', () => {
    expect(formatCompactNumber(2_500_000)).toBe('2.5M');
  });
});

describe('formatRelativeDate', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-08-17T00:00:00.000Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns "today" for the current day', () => {
    expect(formatRelativeDate('2026-08-17T00:00:00.000Z')).toBe('today');
  });

  it('returns days ago for recent dates', () => {
    expect(formatRelativeDate('2026-08-12T00:00:00.000Z')).toBe('5d ago');
  });

  it('returns months ago for older dates', () => {
    expect(formatRelativeDate('2026-05-17T00:00:00.000Z')).toBe('3mo ago');
  });

  it('returns years ago for very old dates', () => {
    expect(formatRelativeDate('2023-08-17T00:00:00.000Z')).toBe('3y ago');
  });
});
