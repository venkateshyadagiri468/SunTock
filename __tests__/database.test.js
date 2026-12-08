const mockMigrations = [];
let mockOnboardingRow = null;
let mockReadinessRow = null;
const execCalls = [];

const mockDb = {
  execAsync: jest.fn(async (sql) => {
    execCalls.push(sql);
  }),
  getAllAsync: jest.fn(async () => mockMigrations.map((v) => ({ version: v }))),
  getFirstAsync: jest.fn(async (sql) => {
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
    }
  }),
};

jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(async () => mockDb),
}));

import {
  getAlarmReadiness,
  getOnboardingPreferences,
  initializeDatabase,
  resetDatabaseInstanceForTesting,
  saveAlarmReadiness,
  saveOnboardingGoals,
  saveWakePreferences,
} from '../src/database/database';

describe('SQLite onboarding & alarm readiness persistence', () => {
  beforeEach(() => {
    mockMigrations.length = 0;
    mockOnboardingRow = null;
    mockReadinessRow = null;
    execCalls.length = 0;
    jest.clearAllMocks();
    resetDatabaseInstanceForTesting();
  });

  test('runs schema migrations v1 and v2 and returns defaults before any save', async () => {
    await initializeDatabase();
    expect(execCalls.some((sql) => sql.includes('CREATE TABLE IF NOT EXISTS onboarding_preferences'))).toBe(true);
    expect(execCalls.some((sql) => sql.includes('CREATE TABLE IF NOT EXISTS alarm_readiness'))).toBe(true);
    expect(mockMigrations).toEqual([1, 2]);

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
});
