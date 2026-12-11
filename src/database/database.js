import * as SQLite from 'expo-sqlite';
import {
  DEFAULT_ALARM_READINESS,
  DEFAULT_WAKE_PREFERENCES,
} from '../constants/onboarding';
import { DEFAULT_ALARM_VALUES } from '../constants/alarms';
import {
  normalizeGoals,
  normalizeMission,
  normalizeRepeatDays,
  validateWakePreferences,
} from '../utils/onboardingValidation';
import {
  normalizeAlarmLabel,
  normalizeSnoozeMinutes,
  normalizeSoundId,
  validateAlarmPayload,
} from '../utils/alarmUtils';
import { runMigrations } from './migrations';

const DB_NAME = 'suntock.db';

let dbInstance = null;
let initPromise = null;

function safeParseJsonArray(raw, fallback) {
  if (typeof raw !== 'string') return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export async function getDatabase() {
  if (dbInstance) {
    return dbInstance;
  }
  if (!initPromise) {
    initPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await runMigrations(db);
      dbInstance = db;
      return db;
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }
  return initPromise;
}

export async function initializeDatabase() {
  return getDatabase();
}

export function resetDatabaseInstanceForTesting() {
  dbInstance = null;
  initPromise = null;
}

export async function getOnboardingPreferences() {
  const db = await getDatabase();
  const row = await db.getFirstAsync(
    'SELECT * FROM onboarding_preferences WHERE id = 1'
  );

  if (!row) {
    return {
      ...DEFAULT_WAKE_PREFERENCES,
      repeatDays: [...DEFAULT_WAKE_PREFERENCES.repeatDays],
      goals: [],
      createdAt: null,
      updatedAt: null,
    };
  }

  const parsedGoals = normalizeGoals(safeParseJsonArray(row.goals_json, []));
  const parsedDays = normalizeRepeatDays(
    safeParseJsonArray(row.repeat_days_json, DEFAULT_WAKE_PREFERENCES.repeatDays)
  );

  return {
    goals: parsedGoals,
    wakeHour:
      typeof row.wake_hour === 'number'
        ? row.wake_hour
        : DEFAULT_WAKE_PREFERENCES.wakeHour,
    wakeMinute:
      typeof row.wake_minute === 'number'
        ? row.wake_minute
        : DEFAULT_WAKE_PREFERENCES.wakeMinute,
    wakePeriod: row.wake_period === 'PM' ? 'PM' : 'AM',
    repeatDays: parsedDays,
    preferredMission: normalizeMission(row.preferred_mission),
    onboardingCompleted: Boolean(row.onboarding_completed),
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || null,
  };
}

export async function saveOnboardingGoals(goals) {
  const db = await getDatabase();
  const existing = await getOnboardingPreferences();
  const normalizedGoals = normalizeGoals(goals);
  const now = new Date().toISOString();
  const createdAt = existing.createdAt || now;

  await db.runAsync(
    `INSERT INTO onboarding_preferences (
      id, goals_json, wake_hour, wake_minute, wake_period,
      repeat_days_json, preferred_mission, onboarding_completed,
      created_at, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      goals_json = excluded.goals_json,
      updated_at = excluded.updated_at`,
    [
      JSON.stringify(normalizedGoals),
      existing.wakeHour,
      existing.wakeMinute,
      existing.wakePeriod,
      JSON.stringify(existing.repeatDays),
      existing.preferredMission,
      existing.onboardingCompleted ? 1 : 0,
      createdAt,
      now,
    ]
  );

  return {
    ...existing,
    goals: normalizedGoals,
    createdAt,
    updatedAt: now,
  };
}

export async function saveWakePreferences(preferences) {
  const validation = validateWakePreferences(preferences);
  if (!validation.valid) {
    throw new Error(validation.errors[0]);
  }

  const db = await getDatabase();
  const existing = await db.getFirstAsync(
    'SELECT created_at FROM onboarding_preferences WHERE id = 1'
  );
  const now = new Date().toISOString();
  const createdAt = existing?.created_at || now;
  const completed = preferences?.onboardingCompleted === false ? 0 : 1;
  const { sanitized } = validation;

  await db.runAsync(
    `INSERT INTO onboarding_preferences (
      id, goals_json, wake_hour, wake_minute, wake_period,
      repeat_days_json, preferred_mission, onboarding_completed,
      created_at, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      goals_json = excluded.goals_json,
      wake_hour = excluded.wake_hour,
      wake_minute = excluded.wake_minute,
      wake_period = excluded.wake_period,
      repeat_days_json = excluded.repeat_days_json,
      preferred_mission = excluded.preferred_mission,
      onboarding_completed = excluded.onboarding_completed,
      updated_at = excluded.updated_at`,
    [
      JSON.stringify(sanitized.goals),
      sanitized.wakeHour,
      sanitized.wakeMinute,
      sanitized.wakePeriod,
      JSON.stringify(sanitized.repeatDays),
      sanitized.preferredMission,
      completed,
      createdAt,
      now,
    ]
  );

  return {
    ...sanitized,
    onboardingCompleted: Boolean(completed),
    createdAt,
    updatedAt: now,
  };
}

export async function getAlarmReadiness() {
  const db = await getDatabase();
  const row = await db.getFirstAsync(
    'SELECT * FROM alarm_readiness WHERE id = 1'
  );

  if (!row) {
    return { ...DEFAULT_ALARM_READINESS };
  }

  return {
    exactAlarmStatus:
      typeof row.exact_alarm_status === 'string'
        ? row.exact_alarm_status
        : DEFAULT_ALARM_READINESS.exactAlarmStatus,
    notificationsStatus:
      typeof row.notifications_status === 'string'
        ? row.notifications_status
        : DEFAULT_ALARM_READINESS.notificationsStatus,
    fallbackModeActive: Boolean(row.fallback_mode_active),
    exactAlarmVerifiedAt: row.exact_alarm_verified_at || null,
    lastTestAlarmAt: row.last_test_alarm_at || null,
    updatedAt: row.updated_at || null,
  };
}

export async function saveAlarmReadiness(readiness) {
  const db = await getDatabase();
  const existing = await getAlarmReadiness();
  const now = new Date().toISOString();

  const next = {
    exactAlarmStatus:
      typeof readiness?.exactAlarmStatus === 'string'
        ? readiness.exactAlarmStatus
        : existing.exactAlarmStatus,
    notificationsStatus:
      typeof readiness?.notificationsStatus === 'string'
        ? readiness.notificationsStatus
        : existing.notificationsStatus,
    fallbackModeActive:
      typeof readiness?.fallbackModeActive === 'boolean'
        ? readiness.fallbackModeActive
        : existing.fallbackModeActive,
    exactAlarmVerifiedAt:
      readiness?.exactAlarmVerifiedAt !== undefined
        ? readiness.exactAlarmVerifiedAt
        : existing.exactAlarmVerifiedAt,
    lastTestAlarmAt:
      readiness?.lastTestAlarmAt !== undefined
        ? readiness.lastTestAlarmAt
        : existing.lastTestAlarmAt,
    updatedAt: now,
  };

  await db.runAsync(
    `INSERT INTO alarm_readiness (
      id, exact_alarm_status, notifications_status, fallback_mode_active,
      exact_alarm_verified_at, last_test_alarm_at, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      exact_alarm_status = excluded.exact_alarm_status,
      notifications_status = excluded.notifications_status,
      fallback_mode_active = excluded.fallback_mode_active,
      exact_alarm_verified_at = excluded.exact_alarm_verified_at,
      last_test_alarm_at = excluded.last_test_alarm_at,
      updated_at = excluded.updated_at`,
    [
      next.exactAlarmStatus,
      next.notificationsStatus,
      next.fallbackModeActive ? 1 : 0,
      next.exactAlarmVerifiedAt,
      next.lastTestAlarmAt,
      next.updatedAt,
    ]
  );

  return next;
}

function mapAlarmRow(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    label: normalizeAlarmLabel(row.label),
    wakeHour:
      typeof row.wake_hour === 'number'
        ? row.wake_hour
        : DEFAULT_ALARM_VALUES.wakeHour,
    wakeMinute:
      typeof row.wake_minute === 'number'
        ? row.wake_minute
        : DEFAULT_ALARM_VALUES.wakeMinute,
    wakePeriod: row.wake_period === 'PM' ? 'PM' : 'AM',
    repeatDays: normalizeRepeatDays(
      safeParseJsonArray(row.repeat_days_json, DEFAULT_ALARM_VALUES.repeatDays)
    ),
    missionId: normalizeMission(row.mission_id),
    soundId: normalizeSoundId(row.sound_id),
    snoozeMinutes: normalizeSnoozeMinutes(row.snooze_minutes),
    enabled: Boolean(row.enabled),
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || null,
  };
}

export async function getAlarms() {
  const db = await getDatabase();
  const rows = await db.getAllAsync('SELECT * FROM alarms ORDER BY id ASC');
  return Array.isArray(rows) ? rows.map(mapAlarmRow).filter(Boolean) : [];
}

export async function getAlarmById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  const db = await getDatabase();
  const row = await db.getFirstAsync('SELECT * FROM alarms WHERE id = ?', [numericId]);
  return mapAlarmRow(row);
}

export async function createAlarm(alarmInput) {
  const validation = validateAlarmPayload(alarmInput);
  if (!validation.valid) {
    throw new Error(validation.errors[0]);
  }

  const db = await getDatabase();
  const now = new Date().toISOString();
  const { sanitized } = validation;

  const result = await db.runAsync(
    `INSERT INTO alarms (
      label, wake_hour, wake_minute, wake_period, repeat_days_json,
      mission_id, sound_id, snooze_minutes, enabled, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      sanitized.label,
      sanitized.wakeHour,
      sanitized.wakeMinute,
      sanitized.wakePeriod,
      JSON.stringify(sanitized.repeatDays),
      sanitized.missionId,
      sanitized.soundId,
      sanitized.snoozeMinutes,
      sanitized.enabled ? 1 : 0,
      now,
      now,
    ]
  );

  const insertedId = Number(result?.lastInsertRowId);
  if (Number.isInteger(insertedId) && insertedId > 0) {
    const created = await getAlarmById(insertedId);
    if (created) return created;
    return {
      id: insertedId,
      ...sanitized,
      createdAt: now,
      updatedAt: now,
    };
  }

  const all = await getAlarms();
  return all[all.length - 1] || null;
}

export async function updateAlarm(id, alarmInput) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error('Alarm ID is invalid.');
  }

  const validation = validateAlarmPayload(alarmInput);
  if (!validation.valid) {
    throw new Error(validation.errors[0]);
  }

  const db = await getDatabase();
  const now = new Date().toISOString();
  const { sanitized } = validation;

  await db.runAsync(
    `UPDATE alarms SET
      label = ?,
      wake_hour = ?,
      wake_minute = ?,
      wake_period = ?,
      repeat_days_json = ?,
      mission_id = ?,
      sound_id = ?,
      snooze_minutes = ?,
      enabled = ?,
      updated_at = ?
    WHERE id = ?`,
    [
      sanitized.label,
      sanitized.wakeHour,
      sanitized.wakeMinute,
      sanitized.wakePeriod,
      JSON.stringify(sanitized.repeatDays),
      sanitized.missionId,
      sanitized.soundId,
      sanitized.snoozeMinutes,
      sanitized.enabled ? 1 : 0,
      now,
      numericId,
    ]
  );

  return getAlarmById(numericId);
}

export async function setAlarmEnabled(id, enabled) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error('Alarm ID is invalid.');
  }

  const db = await getDatabase();
  const now = new Date().toISOString();

  await db.runAsync(
    'UPDATE alarms SET enabled = ?, updated_at = ? WHERE id = ?',
    [enabled ? 1 : 0, now, numericId]
  );

  return getAlarmById(numericId);
}

export async function deleteAlarm(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error('Alarm ID is invalid.');
  }

  const db = await getDatabase();
  await db.runAsync('DELETE FROM alarms WHERE id = ?', [numericId]);
  return { deleted: true, id: numericId };
}

