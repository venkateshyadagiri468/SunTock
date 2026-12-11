export const MIGRATIONS = [
  {
    version: 1,
    name: 'create_onboarding_preferences',
    up: `
      CREATE TABLE IF NOT EXISTS onboarding_preferences (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        goals_json TEXT NOT NULL DEFAULT '[]',
        wake_hour INTEGER NOT NULL DEFAULT 7,
        wake_minute INTEGER NOT NULL DEFAULT 0,
        wake_period TEXT NOT NULL DEFAULT 'AM' CHECK (wake_period IN ('AM', 'PM')),
        repeat_days_json TEXT NOT NULL DEFAULT '[1,2,3,4,5]',
        preferred_mission TEXT NOT NULL DEFAULT 'brain_spark',
        onboarding_completed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `,
  },
  {
    version: 2,
    name: 'create_alarm_readiness',
    up: `
      CREATE TABLE IF NOT EXISTS alarm_readiness (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        exact_alarm_status TEXT NOT NULL DEFAULT 'undetermined',
        notifications_status TEXT NOT NULL DEFAULT 'undetermined',
        fallback_mode_active INTEGER NOT NULL DEFAULT 1,
        exact_alarm_verified_at TEXT,
        last_test_alarm_at TEXT,
        updated_at TEXT NOT NULL
      );
    `,
  },
  {
    version: 3,
    name: 'create_alarms',
    up: `
      CREATE TABLE IF NOT EXISTS alarms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        label TEXT NOT NULL DEFAULT 'Weekday Wake-up',
        wake_hour INTEGER NOT NULL DEFAULT 7,
        wake_minute INTEGER NOT NULL DEFAULT 0,
        wake_period TEXT NOT NULL DEFAULT 'AM' CHECK (wake_period IN ('AM', 'PM')),
        repeat_days_json TEXT NOT NULL DEFAULT '[1,2,3,4,5]',
        mission_id TEXT NOT NULL DEFAULT 'brain_spark',
        sound_id TEXT NOT NULL DEFAULT 'morning_chime',
        snooze_minutes INTEGER NOT NULL DEFAULT 0,
        enabled INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `,
  },
];

export async function runMigrations(db) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const rows = await db.getAllAsync('SELECT version FROM schema_migrations ORDER BY version ASC');
  const appliedVersions = new Set(rows.map((row) => row.version));

  for (const migration of MIGRATIONS) {
    if (!appliedVersions.has(migration.version)) {
      await db.execAsync(migration.up);
      await db.runAsync(
        'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
        [migration.version, migration.name, new Date().toISOString()]
      );
    }
  }
}

