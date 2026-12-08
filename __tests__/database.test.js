const mockMigrations = [];
let mockRow = null;
const execCalls = [];

const mockDb = {
  execAsync: jest.fn(async (sql) => {
    execCalls.push(sql);
  }),
  getAllAsync: jest.fn(async () => mockMigrations.map((v) => ({ version: v }))),
  getFirstAsync: jest.fn(async (sql) => {
    if (sql.includes('SELECT created_at')) {
      return mockRow ? { created_at: mockRow.created_at } : null;
    }
    return mockRow;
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

      mockRow = {
        id: 1,
        goals_json,
        wake_hour,
        wake_minute,
        wake_period,
        repeat_days_json,
        preferred_mission,
        onboarding_completed,
        created_at: mockRow?.created_at || created_at,
        updated_at,
      };
    }
  }),
};

jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(async () => mockDb),
}));

import {
  getOnboardingPreferences,
  initializeDatabase,
  resetDatabaseInstanceForTesting,
  saveOnboardingGoals,
  saveWakePreferences,
} from '../src/database/database';

describe('SQLite onboarding database persistence', () => {
  beforeEach(() => {
    mockMigrations.length = 0;
    mockRow = null;
    execCalls.length = 0;
    jest.clearAllMocks();
    resetDatabaseInstanceForTesting();
  });

  test('runs schema migrations once and returns defaults before any save', async () => {
    await initializeDatabase();
    expect(execCalls.some((sql) => sql.includes('CREATE TABLE IF NOT EXISTS onboarding_preferences'))).toBe(true);
    expect(mockMigrations).toEqual([1]);

    const defaults = await getOnboardingPreferences();
    expect(defaults.wakeHour).toBe(7);
    expect(defaults.wakeMinute).toBe(0);
    expect(defaults.wakePeriod).toBe('AM');
    expect(defaults.repeatDays).toEqual([1, 2, 3, 4, 5]);
    expect(defaults.preferredMission).toBe('brain_spark');
    expect(defaults.onboardingCompleted).toBe(false);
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
});

