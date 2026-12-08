import {
  formatRepeatDaysSummary,
  formatTimeDisplay,
  getMissionById,
  isValidPeriod,
  isValidWakeHour,
  isValidWakeMinute,
  normalizeGoals,
  normalizeMission,
  normalizeRepeatDays,
  validateWakePreferences,
} from '../src/utils/onboardingValidation';

describe('onboardingValidation utilities', () => {
  test('validates 12-hour wake hours and minutes strictly', () => {
    expect(isValidWakeHour(1)).toBe(true);
    expect(isValidWakeHour(12)).toBe(true);
    expect(isValidWakeHour(0)).toBe(false);
    expect(isValidWakeHour(13)).toBe(false);
    expect(isValidWakeHour(7.5)).toBe(false);

    expect(isValidWakeMinute(0)).toBe(true);
    expect(isValidWakeMinute(59)).toBe(true);
    expect(isValidWakeMinute(-1)).toBe(false);
    expect(isValidWakeMinute(60)).toBe(false);

    expect(isValidPeriod('AM')).toBe(true);
    expect(isValidPeriod('PM')).toBe(true);
    expect(isValidPeriod('24H')).toBe(false);
  });

  test('normalizes goals, repeat days, and missions safely', () => {
    expect(normalizeGoals(['stop_snooze', 'invalid_goal', 'stop_snooze', 'wake_on_time'])).toEqual([
      'stop_snooze',
      'wake_on_time',
    ]);

    expect(normalizeRepeatDays([5, 1, 5, 9, -1, 3])).toEqual([1, 3, 5]);
    expect(normalizeMission('pattern_recall')).toBe('pattern_recall');
    expect(normalizeMission('unknown')).toBe('brain_spark');
  });

  test('validates full wake preferences payload', () => {
    const validResult = validateWakePreferences({
      goals: ['stop_snooze'],
      wakeHour: 6,
      wakeMinute: 45,
      wakePeriod: 'AM',
      repeatDays: [1, 2, 3, 4, 5],
      preferredMission: 'steady_start',
    });
    expect(validResult.valid).toBe(true);
    expect(validResult.errors).toEqual([]);

    const invalidResult = validateWakePreferences({
      wakeHour: 14,
      wakeMinute: 72,
      wakePeriod: 'XX',
      repeatDays: [8],
      preferredMission: 'bogus',
    });
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.errors.length).toBeGreaterThanOrEqual(4);
  });

  test('formats display strings accurately', () => {
    expect(formatTimeDisplay(7, 0)).toBe('7:00');
    expect(formatTimeDisplay(11, 5)).toBe('11:05');

    expect(formatRepeatDaysSummary([1, 2, 3, 4, 5])).toBe('Mon – Fri');
    expect(formatRepeatDaysSummary([0, 6])).toBe('Weekends');
    expect(formatRepeatDaysSummary([0, 1, 2, 3, 4, 5, 6])).toBe('Every day');
    expect(formatRepeatDaysSummary([])).toBe('One-time alarm');
    expect(formatRepeatDaysSummary([0, 3])).toBe('Sun, Wed');

    expect(getMissionById('gentle_stretch').title).toBe('Gentle Stretch');
  });
});

