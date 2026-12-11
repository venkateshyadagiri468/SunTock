import {
  ALARM_SOUNDS,
  DEFAULT_ALARM_VALUES,
  SNOOZE_OPTIONS,
} from '../constants/alarms';
import {
  DEFAULT_WAKE_PREFERENCES,
  WEEK_DAYS,
} from '../constants/onboarding';
import {
  formatTimeDisplay,
  isValidPeriod,
  isValidWakeHour,
  isValidWakeMinute,
  normalizeMission,
  normalizeRepeatDays,
} from './onboardingValidation';

const VALID_SOUND_IDS = new Set(ALARM_SOUNDS.map((sound) => sound.id));
const VALID_SNOOZE_VALUES = new Set(SNOOZE_OPTIONS.map((opt) => opt.minutes));
const SHORT_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function normalizeAlarmLabel(label) {
  if (typeof label !== 'string') {
    return DEFAULT_ALARM_VALUES.label;
  }
  const trimmed = label.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 48) : DEFAULT_ALARM_VALUES.label;
}

export function normalizeSoundId(soundId) {
  if (typeof soundId === 'string' && VALID_SOUND_IDS.has(soundId)) {
    return soundId;
  }
  return DEFAULT_ALARM_VALUES.soundId;
}

export function normalizeSnoozeMinutes(snoozeMinutes) {
  const num = Number(snoozeMinutes);
  if (Number.isInteger(num) && VALID_SNOOZE_VALUES.has(num)) {
    return num;
  }
  return DEFAULT_ALARM_VALUES.snoozeMinutes;
}

export function getAlarmSoundById(soundId) {
  return (
    ALARM_SOUNDS.find((sound) => sound.id === soundId) ||
    ALARM_SOUNDS[0]
  );
}

export function formatSnoozeLabel(snoozeMinutes) {
  const normalized = normalizeSnoozeMinutes(snoozeMinutes);
  const match = SNOOZE_OPTIONS.find((opt) => opt.minutes === normalized);
  return match ? match.label : 'Off';
}

export function formatShortRepeatPattern(repeatDays) {
  const normalized = normalizeRepeatDays(repeatDays);
  if (normalized.length === 0) {
    return 'One-time';
  }
  if (normalized.length === 7) {
    return 'Every day';
  }
  return normalized
    .map((dayIndex) => DAY_LETTERS[dayIndex] || WEEK_DAYS[dayIndex]?.shortLabel || '')
    .join(' ');
}

export function to24HourTime(hour12, minute, period) {
  const safeHour = isValidWakeHour(hour12) ? hour12 : DEFAULT_WAKE_PREFERENCES.wakeHour;
  const safeMinute = isValidWakeMinute(minute) ? minute : DEFAULT_WAKE_PREFERENCES.wakeMinute;
  const safePeriod = isValidPeriod(period) ? period : DEFAULT_WAKE_PREFERENCES.wakePeriod;

  let hour24 = safeHour % 12;
  if (safePeriod === 'PM') {
    hour24 += 12;
  }
  return { hour24, minute: safeMinute };
}

export function computeNextOccurrenceLabel(
  wakeHour,
  wakeMinute,
  wakePeriod,
  repeatDays,
  enabled = true,
  now = new Date()
) {
  if (!enabled) {
    return 'Alarm paused · Toggle on to arm';
  }

  const safeNow = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const { hour24, minute } = to24HourTime(wakeHour, wakeMinute, wakePeriod);
  const timeText = `${formatTimeDisplay(wakeHour, wakeMinute)} ${
    isValidPeriod(wakePeriod) ? wakePeriod : 'AM'
  }`;

  const normalizedDays = Array.isArray(repeatDays) ? normalizeRepeatDays(repeatDays) : [];
  const allowedDaySet = normalizedDays.length > 0 ? new Set(normalizedDays) : null;

  for (let offset = 0; offset <= 7; offset += 1) {
    const candidate = new Date(safeNow.getTime());
    candidate.setDate(safeNow.getDate() + offset);
    candidate.setHours(hour24, minute, 0, 0);

    if (candidate.getTime() <= safeNow.getTime()) {
      continue;
    }

    if (allowedDaySet && !allowedDaySet.has(candidate.getDay())) {
      continue;
    }

    if (offset === 0) {
      return `Next occurrence: Today at ${timeText}`;
    }
    if (offset === 1) {
      return `Next occurrence: Tomorrow at ${timeText}`;
    }
    return `Next occurrence: ${SHORT_DAY_NAMES[candidate.getDay()]} at ${timeText}`;
  }

  return `Next occurrence: Tomorrow at ${timeText}`;
}

export function validateAlarmPayload(input) {
  const errors = [];

  if (!isValidWakeHour(input?.wakeHour)) {
    errors.push('Wake-up hour must be between 1 and 12.');
  }
  if (!isValidWakeMinute(input?.wakeMinute)) {
    errors.push('Wake-up minute must be between 00 and 59.');
  }
  if (!isValidPeriod(input?.wakePeriod)) {
    errors.push('Time period must be AM or PM.');
  }
  if (!Array.isArray(input?.repeatDays)) {
    errors.push('Repeat days must be a list of weekdays.');
  } else {
    const hasInvalidDay = input.repeatDays.some(
      (day) => !Number.isInteger(day) || day < 0 || day > 6
    );
    if (hasInvalidDay) {
      errors.push('Repeat days contain an invalid weekday index.');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: {
      label: normalizeAlarmLabel(input?.label),
      wakeHour: isValidWakeHour(input?.wakeHour)
        ? input.wakeHour
        : DEFAULT_ALARM_VALUES.wakeHour,
      wakeMinute: isValidWakeMinute(input?.wakeMinute)
        ? input.wakeMinute
        : DEFAULT_ALARM_VALUES.wakeMinute,
      wakePeriod: isValidPeriod(input?.wakePeriod)
        ? input.wakePeriod
        : DEFAULT_ALARM_VALUES.wakePeriod,
      repeatDays: Array.isArray(input?.repeatDays)
        ? normalizeRepeatDays(input.repeatDays)
        : [...DEFAULT_ALARM_VALUES.repeatDays],
      missionId: normalizeMission(input?.missionId),
      soundId: normalizeSoundId(input?.soundId),
      snoozeMinutes: normalizeSnoozeMinutes(input?.snoozeMinutes),
      enabled: input?.enabled !== false,
    },
  };
}

