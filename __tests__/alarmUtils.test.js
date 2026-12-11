import {
  computeNextOccurrenceLabel,
  formatShortRepeatPattern,
  formatSnoozeLabel,
  getAlarmSoundById,
  normalizeAlarmLabel,
  to24HourTime,
  validateAlarmPayload,
} from '../src/utils/alarmUtils';

describe('alarmUtils', () => {
  test('normalizes alarm labels, sounds, snooze, and repeats', () => {
    expect(normalizeAlarmLabel('   Early Yoga   ')).toBe('Early Yoga');
    expect(normalizeAlarmLabel('   ')).toBe('Weekday Wake-up');
    expect(getAlarmSoundById('sunrise_bells').title).toBe('Sunrise Bells');
    expect(getAlarmSoundById('unknown').id).toBe('morning_chime');
    expect(formatSnoozeLabel(0)).toBe('Off');
    expect(formatSnoozeLabel(10)).toBe('10 min');
    expect(formatShortRepeatPattern([1, 2, 3, 4, 5])).toBe('M T W T F');
    expect(formatShortRepeatPattern([0, 1, 2, 3, 4, 5, 6])).toBe('Every day');
    expect(formatShortRepeatPattern([])).toBe('One-time');
  });

  test('converts 12-hour times to 24-hour equivalents correctly', () => {
    expect(to24HourTime(12, 0, 'AM')).toEqual({ hour24: 0, minute: 0 });
    expect(to24HourTime(7, 30, 'AM')).toEqual({ hour24: 7, minute: 30 });
    expect(to24HourTime(12, 15, 'PM')).toEqual({ hour24: 12, minute: 15 });
    expect(to24HourTime(9, 45, 'PM')).toEqual({ hour24: 21, minute: 45 });
  });

  test('computes next occurrence label for today, tomorrow, future weekday, and paused states', () => {
    // Friday Dec 11, 2026 at 6:00 AM -> 7:00 AM Mon-Fri rings Today
    const earlyFriday = new Date(2026, 11, 11, 6, 0, 0);
    expect(
      computeNextOccurrenceLabel(7, 0, 'AM', [1, 2, 3, 4, 5], true, earlyFriday)
    ).toBe('Next occurrence: Today at 7:00 AM');

    // Friday Dec 11, 2026 at 10:00 AM with daily repeat -> Tomorrow
    const lateFriday = new Date(2026, 11, 11, 10, 0, 0);
    expect(
      computeNextOccurrenceLabel(7, 0, 'AM', [0, 1, 2, 3, 4, 5, 6], true, lateFriday)
    ).toBe('Next occurrence: Tomorrow at 7:00 AM');

    // Friday Dec 11, 2026 at 10:00 AM with Mon-Fri -> Mon at 7:00 AM
    expect(
      computeNextOccurrenceLabel(7, 0, 'AM', [1, 2, 3, 4, 5], true, lateFriday)
    ).toBe('Next occurrence: Mon at 7:00 AM');

    // Paused state
    expect(
      computeNextOccurrenceLabel(7, 0, 'AM', [1, 2, 3, 4, 5], false, earlyFriday)
    ).toBe('Alarm paused · Toggle on to arm');
  });

  test('validates alarm payloads strictly and rejects out-of-range inputs', () => {
    const valid = validateAlarmPayload({
      label: ' Morning Stretch ',
      wakeHour: 6,
      wakeMinute: 45,
      wakePeriod: 'AM',
      repeatDays: [5, 1, 3],
      missionId: 'gentle_stretch',
      soundId: 'soft_harp',
      snoozeMinutes: 5,
      enabled: true,
    });

    expect(valid.valid).toBe(true);
    expect(valid.sanitized.repeatDays).toEqual([1, 3, 5]);
    expect(valid.sanitized.label).toBe('Morning Stretch');

    const invalid = validateAlarmPayload({
      wakeHour: 13,
      wakeMinute: 62,
      wakePeriod: 'XX',
      repeatDays: [9],
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.length).toBeGreaterThanOrEqual(4);
  });
});

