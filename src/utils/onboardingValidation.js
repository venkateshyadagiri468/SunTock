import {
  DEFAULT_WAKE_PREFERENCES,
  MORNING_GOALS,
  PREFERRED_MISSIONS,
  WEEK_DAYS,
} from '../constants/onboarding';

const VALID_GOAL_IDS = new Set(MORNING_GOALS.map((g) => g.id));
const VALID_MISSION_IDS = new Set(PREFERRED_MISSIONS.map((m) => m.id));
const DAY_SHORT_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function isValidWakeHour(hour) {
  return Number.isInteger(hour) && hour >= 1 && hour <= 12;
}

export function isValidWakeMinute(minute) {
  return Number.isInteger(minute) && minute >= 0 && minute <= 59;
}

export function isValidPeriod(period) {
  return period === 'AM' || period === 'PM';
}

export function normalizeGoals(goals) {
  if (!Array.isArray(goals)) return [];
  const seen = new Set();
  const normalized = [];
  for (const id of goals) {
    if (typeof id === 'string' && VALID_GOAL_IDS.has(id) && !seen.has(id)) {
      seen.add(id);
      normalized.push(id);
    }
  }
  return normalized;
}

export function normalizeRepeatDays(days) {
  if (!Array.isArray(days)) return [...DEFAULT_WAKE_PREFERENCES.repeatDays];
  const valid = new Set();
  for (const d of days) {
    if (Number.isInteger(d) && d >= 0 && d <= 6) {
      valid.add(d);
    }
  }
  return Array.from(valid).sort((a, b) => a - b);
}

export function normalizeMission(missionId) {
  if (typeof missionId === 'string' && VALID_MISSION_IDS.has(missionId)) {
    return missionId;
  }
  return DEFAULT_WAKE_PREFERENCES.preferredMission;
}

export function validateWakePreferences(prefs) {
  const errors = [];

  if (!isValidWakeHour(prefs?.wakeHour)) {
    errors.push('Wake-up hour must be between 1 and 12.');
  }
  if (!isValidWakeMinute(prefs?.wakeMinute)) {
    errors.push('Wake-up minute must be between 00 and 59.');
  }
  if (!isValidPeriod(prefs?.wakePeriod)) {
    errors.push('Time period must be AM or PM.');
  }
  if (!Array.isArray(prefs?.repeatDays)) {
    errors.push('Repeat days must be a list of weekdays.');
  } else {
    const invalidDay = prefs.repeatDays.some((d) => !Number.isInteger(d) || d < 0 || d > 6);
    if (invalidDay) {
      errors.push('Repeat days contain an invalid weekday index.');
    }
  }
  if (!VALID_MISSION_IDS.has(prefs?.preferredMission)) {
    errors.push('Please select a valid preferred mission.');
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: {
      goals: normalizeGoals(prefs?.goals),
      wakeHour: isValidWakeHour(prefs?.wakeHour)
        ? prefs.wakeHour
        : DEFAULT_WAKE_PREFERENCES.wakeHour,
      wakeMinute: isValidWakeMinute(prefs?.wakeMinute)
        ? prefs.wakeMinute
        : DEFAULT_WAKE_PREFERENCES.wakeMinute,
      wakePeriod: isValidPeriod(prefs?.wakePeriod)
        ? prefs.wakePeriod
        : DEFAULT_WAKE_PREFERENCES.wakePeriod,
      repeatDays: Array.isArray(prefs?.repeatDays)
        ? normalizeRepeatDays(prefs.repeatDays)
        : [...DEFAULT_WAKE_PREFERENCES.repeatDays],
      preferredMission: normalizeMission(prefs?.preferredMission),
    },
  };
}

export function formatTimeDisplay(hour, minute) {
  const safeHour = isValidWakeHour(hour) ? hour : DEFAULT_WAKE_PREFERENCES.wakeHour;
  const safeMinute = isValidWakeMinute(minute) ? minute : DEFAULT_WAKE_PREFERENCES.wakeMinute;
  return `${safeHour}:${String(safeMinute).padStart(2, '0')}`;
}

export function formatRepeatDaysSummary(repeatDays) {
  const normalized = normalizeRepeatDays(repeatDays);
  if (normalized.length === 0) {
    return 'One-time alarm';
  }
  if (normalized.length === 7) {
    return 'Every day';
  }
  if (
    normalized.length === 5 &&
    normalized.every((day, idx) => day === idx + 1)
  ) {
    return 'Mon – Fri';
  }
  if (normalized.length === 2 && normalized[0] === 0 && normalized[1] === 6) {
    return 'Weekends';
  }
  return normalized.map((dayIndex) => DAY_SHORT_NAMES[dayIndex] || WEEK_DAYS[dayIndex]?.fullLabel).join(', ');
}

export function getMissionById(missionId) {
  return (
    PREFERRED_MISSIONS.find((m) => m.id === missionId) ||
    PREFERRED_MISSIONS[0]
  );
}

