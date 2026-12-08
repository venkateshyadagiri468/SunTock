import {
  getEnterGreetingLabel,
  getTimeOfDayPeriod,
} from '../src/utils/timeOfDay';

describe('timeOfDay greeting utilities', () => {
  test('maps local hours to morning, afternoon, evening, and night accurately', () => {
    expect(getTimeOfDayPeriod(new Date(2026, 11, 8, 5, 0))).toBe('morning');
    expect(getTimeOfDayPeriod(new Date(2026, 11, 8, 11, 59))).toBe('morning');

    expect(getTimeOfDayPeriod(new Date(2026, 11, 8, 12, 0))).toBe('afternoon');
    expect(getTimeOfDayPeriod(new Date(2026, 11, 8, 16, 59))).toBe('afternoon');

    expect(getTimeOfDayPeriod(new Date(2026, 11, 8, 17, 0))).toBe('evening');
    expect(getTimeOfDayPeriod(new Date(2026, 11, 8, 20, 59))).toBe('evening');

    expect(getTimeOfDayPeriod(new Date(2026, 11, 8, 21, 0))).toBe('night');
    expect(getTimeOfDayPeriod(new Date(2026, 11, 8, 2, 30))).toBe('night');
    expect(getTimeOfDayPeriod(new Date(2026, 11, 8, 4, 59))).toBe('night');
  });

  test('formats Enter <period> button labels', () => {
    expect(getEnterGreetingLabel(new Date(2026, 11, 8, 7, 0))).toBe('Enter morning');
    expect(getEnterGreetingLabel(new Date(2026, 11, 8, 14, 15))).toBe('Enter afternoon');
    expect(getEnterGreetingLabel(new Date(2026, 11, 8, 19, 55))).toBe('Enter evening');
    expect(getEnterGreetingLabel(new Date(2026, 11, 8, 23, 10))).toBe('Enter night');
  });
});

