const mockMigrations = [];
let mockOnboardingRow = null;
let mockReadinessRow = null;
let mockAlarmRows = [];
let nextAlarmId = 1;
const execCalls = [];

const mockDb = {
  execAsync: jest.fn(async (sql) => {
    execCalls.push(sql);
  }),
  getAllAsync: jest.fn(async (sql) => {
    if (sql.includes('FROM alarms')) {
      return [...mockAlarmRows];
    }
    return mockMigrations.map((v) => ({ version: v }));
  }),
  getFirstAsync: jest.fn(async (sql, params = []) => {
    if (sql.includes('FROM alarms WHERE id = ?')) {
      return mockAlarmRows.find((r) => r.id === params[0]) || null;
    }
    if (sql.includes('FROM alarm_readiness')) {
      return mockReadinessRow;
    }
    if (sql.includes('SELECT created_at')) {
      return mockOnboardingRow ? { created_at: mockOnboardingRow.created_at } : null;
    }
    return mockOnboardingRow;
  }),
  runAsync: jest.fn(async (sql, params) => {
    if (sql.includes('INSERT INTO schema_migrations')) {
      mockMigrations.push(params[0]);
      return;
    }
    if (sql.includes('INSERT INTO onboarding_preferences')) {
      const [
        goals_json,
        wake_hour,
        wake_minute,
        wake_period,
        repeat_days_json,
        preferred_mission,
        onboarding_completed,
        created_at,
        updated_at,
      ] = params;

      mockOnboardingRow = {
        id: 1,
        goals_json,
        wake_hour,
        wake_minute,
        wake_period,
        repeat_days_json,
        preferred_mission,
        onboarding_completed,
        created_at: mockOnboardingRow?.created_at || created_at,
        updated_at,
      };
      return;
    }
    if (sql.includes('INSERT INTO alarm_readiness')) {
      const [
        exact_alarm_status,
        notifications_status,
        fallback_mode_active,
        exact_alarm_verified_at,
        last_test_alarm_at,
        updated_at,
      ] = params;

      mockReadinessRow = {
        id: 1,
        exact_alarm_status,
        notifications_status,
        fallback_mode_active,
        exact_alarm_verified_at,
        last_test_alarm_at,
        updated_at,
      };
      return;
    }
    if (sql.includes('INSERT INTO alarms')) {
      const [
        label,
        wake_hour,
        wake_minute,
        wake_period,
        repeat_days_json,
        mission_id,
        sound_id,
        snooze_minutes,
        enabled,
        created_at,
        updated_at,
      ] = params;
      const newRow = {
        id: nextAlarmId,
        label,
        wake_hour,
        wake_minute,
        wake_period,
        repeat_days_json,
        mission_id,
        sound_id,
        snooze_minutes,
        enabled,
        created_at,
        updated_at,
      };
      nextAlarmId += 1;
      mockAlarmRows.push(newRow);
      return { lastInsertRowId: newRow.id };
    }
    if (sql.includes('UPDATE alarms SET enabled = ?')) {
      const [enabled, updated_at, id] = params;
      const row = mockAlarmRows.find((r) => r.id === id);
      if (row) {
        row.enabled = enabled;
        row.updated_at = updated_at;
      }
      return;
    }
    if (sql.includes('UPDATE alarms SET')) {
      const [
        label,
        wake_hour,
        wake_minute,
        wake_period,
        repeat_days_json,
        mission_id,
        sound_id,
        snooze_minutes,
        enabled,
        updated_at,
        id,
      ] = params;
      const row = mockAlarmRows.find((r) => r.id === id);
      if (row) {
        Object.assign(row, {
          label,
          wake_hour,
          wake_minute,
          wake_period,
          repeat_days_json,
          mission_id,
          sound_id,
          snooze_minutes,
          enabled,
          updated_at,
        });
      }
      return;
    }
    if (sql.includes('DELETE FROM alarms WHERE id = ?')) {
      mockAlarmRows = mockAlarmRows.filter((r) => r.id !== params[0]);
    }
  }),
};

jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(async () => mockDb),
}));

import {
  createAlarm,
  deleteAlarm,
  getAlarmById,
  getAlarmReadiness,
  getAlarms,
  getOnboardingPreferences,
  initializeDatabase,
  resetDatabaseInstanceForTesting,
  saveAlarmReadiness,
  saveOnboardingGoals,
  saveWakePreferences,
  setAlarmEnabled,
  updateAlarm,
} from '../src/database/database';

describe('SQLite onboarding, readiness, and alarms persistence', () => {
  beforeEach(() => {
    mockMigrations.length = 0;
    mockOnboardingRow = null;
    mockReadinessRow = null;
    mockAlarmRows = [];
    nextAlarmId = 1;
    execCalls.length = 0;
    jest.clearAllMocks();
    resetDatabaseInstanceForTesting();
  });

  test('runs schema migrations v1, v2, and v3 and returns defaults before any save', async () => {
    await initializeDatabase();
    expect(execCalls.some((sql) => sql.includes('CREATE TABLE IF NOT EXISTS onboarding_preferences'))).toBe(true);
    expect(execCalls.some((sql) => sql.includes('CREATE TABLE IF NOT EXISTS alarm_readiness'))).toBe(true);
    expect(execCalls.some((sql) => sql.includes('CREATE TABLE IF NOT EXISTS alarms'))).toBe(true);
    expect(mockMigrations).toEqual([1, 2, 3]);

    const defaults = await getOnboardingPreferences();
    expect(defaults.wakeHour).toBe(7);
    expect(defaults.wakeMinute).toBe(0);
    expect(defaults.wakePeriod).toBe('AM');
    expect(defaults.repeatDays).toEqual([1, 2, 3, 4, 5]);
    expect(defaults.preferredMission).toBe('brain_spark');
    expect(defaults.onboardingCompleted).toBe(false);

    const readinessDefaults = await getAlarmReadiness();
    expect(readinessDefaults.notificationsStatus).toBe('undetermined');
    expect(readinessDefaults.fallbackModeActive).toBe(true);
  });

  test('saves goals, updates wake preferences, and persists across restart', async () => {
    await saveOnboardingGoals(['stop_snooze', 'wake_on_time']);
    const afterGoals = await getOnboardingPreferences();
    expect(afterGoals.goals).toEqual(['stop_snooze', 'wake_on_time']);
    expect(afterGoals.createdAt).toBeTruthy();

    const saved = await saveWakePreferences({
      goals: ['stop_snooze', 'wake_on_time'],
      wakeHour: 6,
      wakeMinute: 30,
      wakePeriod: 'AM',
      repeatDays: [0, 1, 2, 3, 4, 5, 6],
      preferredMission: 'pattern_recall',
      onboardingCompleted: true,
    });

    expect(saved.wakeHour).toBe(6);
    expect(saved.wakeMinute).toBe(30);
    expect(saved.onboardingCompleted).toBe(true);

    // Simulate app restart
    resetDatabaseInstanceForTesting();
    const reloaded = await getOnboardingPreferences();
    expect(reloaded.goals).toEqual(['stop_snooze', 'wake_on_time']);
    expect(reloaded.wakeHour).toBe(6);
    expect(reloaded.wakeMinute).toBe(30);
    expect(reloaded.wakePeriod).toBe('AM');
    expect(reloaded.repeatDays).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(reloaded.preferredMission).toBe('pattern_recall');
    expect(reloaded.onboardingCompleted).toBe(true);
    expect(reloaded.createdAt).toBe(afterGoals.createdAt);
  });

  test('persists alarm readiness status and test alarm timestamp', async () => {
    const saved = await saveAlarmReadiness({
      exactAlarmStatus: 'authorized',
      notificationsStatus: 'granted',
      fallbackModeActive: false,
      exactAlarmVerifiedAt: '2026-12-08T12:30:00.000Z',
      lastTestAlarmAt: '2026-12-08T12:31:00.000Z',
    });

    expect(saved.exactAlarmStatus).toBe('authorized');
    expect(saved.fallbackModeActive).toBe(false);

    resetDatabaseInstanceForTesting();
    const reloaded = await getAlarmReadiness();
    expect(reloaded.exactAlarmStatus).toBe('authorized');
    expect(reloaded.notificationsStatus).toBe('granted');
    expect(reloaded.fallbackModeActive).toBe(false);
    expect(reloaded.lastTestAlarmAt).toBe('2026-12-08T12:31:00.000Z');
  });

  test('creates, reads, updates, toggles, and deletes alarms in v3 table', async () => {
    expect(await getAlarms()).toEqual([]);

    const created = await createAlarm({
      label: 'Weekday Wake-up',
      wakeHour: 7,
      wakeMinute: 0,
      wakePeriod: 'AM',
      repeatDays: [1, 2, 3, 4, 5],
      missionId: 'brain_spark',
      soundId: 'morning_chime',
      snoozeMinutes: 0,
      enabled: true,
    });

    expect(created.id).toBe(1);
    expect((await getAlarms())).toHaveLength(1);

    const updated = await updateAlarm(1, {
      label: 'Gym Morning',
      wakeHour: 6,
      wakeMinute: 15,
      wakePeriod: 'AM',
      repeatDays: [1, 3, 5],
      missionId: 'steady_start',
      soundId: 'sunrise_bells',
      snoozeMinutes: 5,
      enabled: true,
    });
    expect(updated.label).toBe('Gym Morning');
    expect(updated.wakeHour).toBe(6);
    expect(updated.snoozeMinutes).toBe(5);

    const toggled = await setAlarmEnabled(1, false);
    expect(toggled.enabled).toBe(false);

    await deleteAlarm(1);
    expect(await getAlarmById(1)).toBeNull();
    expect(await getAlarms()).toEqual([]);
  });
});
