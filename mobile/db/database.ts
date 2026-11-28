import * as SQLite from 'expo-sqlite';
import type {
  DistanceUnit,
  Exercise,
  Muscle,
  TrackingType,
} from '../data/exercises';
import { predefinedPlans, type Plan, type PlanExercise } from '../data/plans';
import type { WorkoutRecord } from '../store/historySlice';
import type { ActiveSession, SessionExercise } from '../store/sessionSlice';

export type StoredProfile = {
  name: string;
  email: string;
  unit: 'kg' | 'lb';
  heightCm: string;
  weightVal: string;
  restSec: string;
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
};

export type InitialDbState = {
  profile: StoredProfile | null;
  plans: Plan[];
  history: WorkoutRecord[];
  hasMoreHistory: boolean;
  customExercises: Exercise[];
  activeSession: ActiveSession | null;
};

const DB_NAME = 'hercules.db';
const INITIAL_HISTORY_LIMIT = 25;

let dbInstance: SQLite.SQLiteDatabase | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function enqueueWrite(
  task: (db: SQLite.SQLiteDatabase) => Promise<void>,
): Promise<void> {
  writeQueue = writeQueue
    .then(async () => {
      const db = await getDb();
      await task(db);
    })
    .catch((err) => {
      console.error('[DB] write failed:', err);
    });
  return writeQueue;
}

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
  }
  return dbInstance;
}

async function ensureColumn(
  db: SQLite.SQLiteDatabase,
  table: string,
  column: string,
  definition: string,
): Promise<void> {
  const cols = await db.getAllAsync<{ name: string }>(
    `PRAGMA table_info(${table})`,
  );
  if (!cols.some((c) => c.name === column)) {
    await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export async function initDatabase(): Promise<void> {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      email TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      unit TEXT NOT NULL DEFAULT 'kg',
      height_cm TEXT NOT NULL DEFAULT '175',
      weight_val TEXT NOT NULL DEFAULT '',
      rest_sec TEXT NOT NULL DEFAULT '90',
      week_start TEXT NOT NULL DEFAULT 'sun',
      updated_at INTEGER NOT NULL,
      dirty INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      unit TEXT NOT NULL DEFAULT 'kg',
      height_cm TEXT NOT NULL DEFAULT '175',
      weight_val TEXT NOT NULL DEFAULT '',
      rest_sec TEXT NOT NULL DEFAULT '90',
      updated_at INTEGER NOT NULL,
      dirty INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS plans (
      id TEXT PRIMARY KEY,
      user_email TEXT NOT NULL DEFAULT '',
      name TEXT NOT NULL,
      exercises_json TEXT NOT NULL,
      last_used_at TEXT,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER,
      dirty INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS workout_history (
      id TEXT PRIMARY KEY,
      user_email TEXT NOT NULL DEFAULT '',
      plan_name TEXT,
      started_at INTEGER NOT NULL,
      ended_at INTEGER NOT NULL,
      exercise_log_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER,
      dirty INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS custom_exercises (
      id TEXT PRIMARY KEY,
      user_email TEXT NOT NULL DEFAULT '',
      name TEXT NOT NULL,
      muscle TEXT NOT NULL,
      secondary_json TEXT NOT NULL,
      tracking_type TEXT NOT NULL,
      distance_unit TEXT,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER,
      dirty INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS active_session (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      session_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  await ensureColumn(db, 'users', 'week_start', "TEXT NOT NULL DEFAULT 'sun'");
  await ensureColumn(db, 'plans', 'user_email', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(
    db,
    'workout_history',
    'user_email',
    "TEXT NOT NULL DEFAULT ''",
  );
  await ensureColumn(
    db,
    'custom_exercises',
    'user_email',
    "TEXT NOT NULL DEFAULT ''",
  );
}

type UserRow = {
  email: string;
  name: string;
  unit: string;
  height_cm: string;
  weight_val: string;
  rest_sec: string;
  week_start?: string;
};

type PlanRow = {
  id: string;
  name: string;
  exercises_json: string;
  last_used_at: string | null;
};

type HistoryRow = {
  id: string;
  plan_name: string | null;
  started_at: number;
  ended_at: number;
  exercise_log_json: string;
};

type CustomExerciseRow = {
  id: string;
  name: string;
  muscle: string;
  secondary_json: string;
  tracking_type: string;
  distance_unit: string | null;
};

type ActiveSessionRow = {
  session_json: string;
};

function parseWeekStart(raw?: string): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  if (raw === 'mon' || raw === '1') return 1;
  if (raw === '2') return 2;
  if (raw === '3') return 3;
  if (raw === '4') return 4;
  if (raw === '5') return 5;
  if (raw === '6') return 6;
  return 0;
}

function mapUserRow(row: UserRow): StoredProfile {
  return {
    name: row.name,
    email: row.email,
    unit: row.unit === 'lb' ? 'lb' : 'kg',
    heightCm: row.height_cm,
    weightVal: row.weight_val,
    restSec: row.rest_sec,
    weekStart: parseWeekStart(row.week_start),
  };
}

async function seedPredefinedPlansForUser(
  db: SQLite.SQLiteDatabase,
  email: string,
): Promise<void> {
  const baseTime = Date.now();
  for (let i = 0; i < predefinedPlans.length; i++) {
    const plan = predefinedPlans[i];
    const scopedId = `${email}::${plan.id}`;
    await db.runAsync(
      `INSERT OR IGNORE INTO plans
        (id, user_email, name, exercises_json, last_used_at, updated_at, deleted_at, dirty)
       VALUES (?, ?, ?, ?, ?, ?, NULL, 1)`,
      [
        scopedId,
        email,
        plan.name,
        JSON.stringify(plan.exercises),
        plan.lastUsedAt,
        baseTime - i,
      ],
    );
  }
}

async function loadStateForEmail(
  db: SQLite.SQLiteDatabase,
  email: string,
): Promise<InitialDbState> {
  const [userRow, planRows, historyRows, customRows, sessionRow] =
    await Promise.all([
      db.getFirstAsync<UserRow>(
        'SELECT email, name, unit, height_cm, weight_val, rest_sec, week_start FROM users WHERE email = ?',
        [email],
      ),
      db.getAllAsync<PlanRow>(
        'SELECT id, name, exercises_json, last_used_at FROM plans WHERE user_email = ? AND deleted_at IS NULL ORDER BY updated_at DESC',
        [email],
      ),
      db.getAllAsync<HistoryRow>(
        'SELECT id, plan_name, started_at, ended_at, exercise_log_json FROM workout_history WHERE user_email = ? AND deleted_at IS NULL ORDER BY ended_at DESC LIMIT ?',
        [email, INITIAL_HISTORY_LIMIT],
      ),
      db.getAllAsync<CustomExerciseRow>(
        'SELECT id, name, muscle, secondary_json, tracking_type, distance_unit FROM custom_exercises WHERE user_email = ? AND deleted_at IS NULL ORDER BY updated_at DESC',
        [email],
      ),
      db.getFirstAsync<ActiveSessionRow>(
        'SELECT session_json FROM active_session WHERE id = 1',
      ),
    ]);

  if (!userRow) {
    return {
      profile: null,
      plans: [],
      history: [],
      hasMoreHistory: false,
      customExercises: [],
      activeSession: null,
    };
  }

  const plans: Plan[] = planRows.map((row) => {
    const exercises = JSON.parse(row.exercises_json) as PlanExercise[];
    return {
      id: row.id,
      name: row.name,
      exerciseCount: exercises.length,
      lastUsedAt: row.last_used_at,
      exercises,
    };
  });

  const history: WorkoutRecord[] = historyRows.map((row) => ({
    id: row.id,
    planName: row.plan_name,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    exercises: JSON.parse(row.exercise_log_json) as SessionExercise[],
  }));

  const customExercises: Exercise[] = customRows.map((row) => ({
    id: row.id,
    name: row.name,
    muscle: row.muscle as Muscle,
    secondary: JSON.parse(row.secondary_json) as string[],
    trackingType: row.tracking_type as TrackingType,
    distanceUnit: (row.distance_unit as DistanceUnit | null) ?? undefined,
    isCustom: true,
  }));

  const activeSession: ActiveSession | null = sessionRow
    ? (JSON.parse(sessionRow.session_json) as ActiveSession)
    : null;

  return {
    profile: mapUserRow(userRow),
    plans,
    history,
    hasMoreHistory: historyRows.length === INITIAL_HISTORY_LIMIT,
    customExercises,
    activeSession,
  };
}

export async function loadInitialState(): Promise<InitialDbState> {
  const db = await getDb();

  const [activeMeta, legacyDone] = await Promise.all([
    db.getFirstAsync<{ value: string }>(
      "SELECT value FROM app_meta WHERE key = 'active_user_email'",
    ),
    db.getFirstAsync<{ value: string }>(
      "SELECT value FROM app_meta WHERE key = 'migrated_multi_user_v1'",
    ),
  ]);

  let activeEmail = activeMeta?.value ?? '';

  if (!legacyDone) {
    const legacyProfile = await db.getFirstAsync<UserRow>(
      'SELECT email, name, unit, height_cm, weight_val, rest_sec FROM profile WHERE id = 1',
    );
    await db.withTransactionAsync(async () => {
      if (legacyProfile && legacyProfile.email) {
        const email = normalizeEmail(legacyProfile.email);
        await db.runAsync(
          `INSERT OR IGNORE INTO users
            (email, name, unit, height_cm, weight_val, rest_sec, updated_at, dirty)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
          [
            email,
            legacyProfile.name,
            legacyProfile.unit,
            legacyProfile.height_cm,
            legacyProfile.weight_val,
            legacyProfile.rest_sec,
            Date.now(),
          ],
        );
        await db.runAsync(
          "UPDATE plans SET user_email = ? WHERE user_email = ''",
          [email],
        );
        await db.runAsync(
          "UPDATE workout_history SET user_email = ? WHERE user_email = ''",
          [email],
        );
        await db.runAsync(
          "UPDATE custom_exercises SET user_email = ? WHERE user_email = ''",
          [email],
        );
        if (!activeEmail) {
          activeEmail = email;
          await db.runAsync(
            "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('active_user_email', ?)",
            [email],
          );
        }
      }
      await db.runAsync(
        "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('migrated_multi_user_v1', '1')",
      );
    });
  }

  if (!activeEmail) {
    return {
      profile: null,
      plans: [],
      history: [],
      hasMoreHistory: false,
      customExercises: [],
      activeSession: null,
    };
  }

  const v2Row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM app_meta WHERE key = 'seeded_plans_v2'",
  );
  if (!v2Row) {
    const baseTime = Date.now();
    await db.withTransactionAsync(async () => {
      for (let i = 0; i < predefinedPlans.length; i++) {
        const plan = predefinedPlans[i];
        await db.runAsync(
          `UPDATE plans
           SET name = ?, exercises_json = ?, updated_at = ?, dirty = 1
           WHERE id = ? AND deleted_at IS NULL`,
          [plan.name, JSON.stringify(plan.exercises), baseTime - i, plan.id],
        );
      }
      await db.runAsync(
        "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seeded_plans_v2', '1')",
      );
    });
  }

  return loadStateForEmail(db, activeEmail);
}

export async function findUserByEmail(
  rawEmail: string,
): Promise<StoredProfile | null> {
  const db = await getDb();
  const email = normalizeEmail(rawEmail);
  const row = await db.getFirstAsync<UserRow>(
    'SELECT email, name, unit, height_cm, weight_val, rest_sec, week_start FROM users WHERE email = ?',
    [email],
  );
  return row ? mapUserRow(row) : null;
}

export async function loginExistingUser(
  rawEmail: string,
  nameOverride?: string,
): Promise<InitialDbState> {
  const db = await getDb();
  const email = normalizeEmail(rawEmail);
  await db.withTransactionAsync(async () => {
    if (nameOverride && nameOverride.trim()) {
      await db.runAsync(
        'UPDATE users SET name = ?, updated_at = ?, dirty = 1 WHERE email = ?',
        [nameOverride.trim(), Date.now(), email],
      );
    }
    await db.runAsync(
      "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('active_user_email', ?)",
      [email],
    );
  });
  return loadStateForEmail(db, email);
}

export async function registerNewUser(
  profile: StoredProfile,
): Promise<InitialDbState> {
  const db = await getDb();
  const email = normalizeEmail(profile.email);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT OR REPLACE INTO users
        (email, name, unit, height_cm, weight_val, rest_sec, updated_at, dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        email,
        profile.name.trim(),
        profile.unit,
        profile.heightCm,
        profile.weightVal,
        profile.restSec,
        Date.now(),
      ],
    );
    const existingPlans = await db.getFirstAsync<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM plans WHERE user_email = ? AND deleted_at IS NULL',
      [email],
    );
    if ((existingPlans?.cnt ?? 0) === 0) {
      await seedPredefinedPlansForUser(db, email);
    }
    await db.runAsync(
      "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('active_user_email', ?)",
      [email],
    );
  });
  return loadStateForEmail(db, email);
}

export async function logoutUser(): Promise<void> {
  return enqueueWrite(async (db) => {
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM active_session WHERE id = 1');
      await db.runAsync(
        "DELETE FROM app_meta WHERE key = 'active_user_email'",
      );
    });
  });
}

export async function loadOlderHistory(
  rawEmail: string,
  beforeEndedAt: number,
  limit = 100,
): Promise<WorkoutRecord[]> {
  const db = await getDb();
  const email = normalizeEmail(rawEmail);
  const rows = await db.getAllAsync<HistoryRow>(
    'SELECT id, plan_name, started_at, ended_at, exercise_log_json FROM workout_history WHERE user_email = ? AND deleted_at IS NULL AND ended_at < ? ORDER BY ended_at DESC LIMIT ?',
    [email, beforeEndedAt, limit],
  );
  return rows.map((row) => ({
    id: row.id,
    planName: row.plan_name,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    exercises: JSON.parse(row.exercise_log_json) as SessionExercise[],
  }));
}

export async function loadAllHistoryForExport(
  rawEmail: string,
): Promise<WorkoutRecord[]> {
  const db = await getDb();
  const email = normalizeEmail(rawEmail);
  const rows = await db.getAllAsync<HistoryRow>(
    'SELECT id, plan_name, started_at, ended_at, exercise_log_json FROM workout_history WHERE user_email = ? AND deleted_at IS NULL ORDER BY ended_at DESC',
    [email],
  );
  return rows.map((row) => ({
    id: row.id,
    planName: row.plan_name,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    exercises: JSON.parse(row.exercise_log_json) as SessionExercise[],
  }));
}

export function saveProfile(profile: StoredProfile): Promise<void> {
  const email = normalizeEmail(profile.email);
  if (!email) return Promise.resolve();
  return enqueueWrite(async (db) => {
    await db.runAsync(
      `INSERT OR REPLACE INTO users
        (email, name, unit, height_cm, weight_val, rest_sec, week_start, updated_at, dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        email,
        profile.name,
        profile.unit,
        profile.heightCm,
        profile.weightVal,
        profile.restSec,
        String(profile.weekStart ?? 0),
        Date.now(),
      ],
    );
  });
}

export function upsertPlan(plan: Plan, rawEmail: string): Promise<void> {
  const email = normalizeEmail(rawEmail);
  return enqueueWrite(async (db) => {
    await db.runAsync(
      `INSERT OR REPLACE INTO plans
        (id, user_email, name, exercises_json, last_used_at, updated_at, deleted_at, dirty)
       VALUES (?, ?, ?, ?, ?, ?, NULL, 1)`,
      [
        plan.id,
        email,
        plan.name,
        JSON.stringify(plan.exercises),
        plan.lastUsedAt,
        Date.now(),
      ],
    );
  });
}

export function softDeletePlan(id: string): Promise<void> {
  return enqueueWrite(async (db) => {
    const now = Date.now();
    await db.runAsync(
      'UPDATE plans SET deleted_at = ?, updated_at = ?, dirty = 1 WHERE id = ?',
      [now, now, id],
    );
  });
}

export function insertWorkoutRecord(
  record: WorkoutRecord,
  rawEmail: string,
): Promise<void> {
  const email = normalizeEmail(rawEmail);
  return enqueueWrite(async (db) => {
    await db.runAsync(
      `INSERT OR REPLACE INTO workout_history
        (id, user_email, plan_name, started_at, ended_at, exercise_log_json, updated_at, deleted_at, dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, NULL, 1)`,
      [
        record.id,
        email,
        record.planName,
        record.startedAt,
        record.endedAt,
        JSON.stringify(record.exercises),
        Date.now(),
      ],
    );
  });
}

export function softDeleteWorkoutRecord(id: string): Promise<void> {
  return enqueueWrite(async (db) => {
    const now = Date.now();
    await db.runAsync(
      'UPDATE workout_history SET deleted_at = ?, updated_at = ?, dirty = 1 WHERE id = ?',
      [now, now, id],
    );
  });
}

export function insertCustomExercise(
  exercise: Exercise,
  rawEmail: string,
): Promise<void> {
  const email = normalizeEmail(rawEmail);
  return enqueueWrite(async (db) => {
    await db.runAsync(
      `INSERT OR REPLACE INTO custom_exercises
        (id, user_email, name, muscle, secondary_json, tracking_type, distance_unit, updated_at, deleted_at, dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, 1)`,
      [
        exercise.id,
        email,
        exercise.name,
        exercise.muscle,
        JSON.stringify(exercise.secondary),
        exercise.trackingType ?? 'weight_reps',
        exercise.distanceUnit ?? null,
        Date.now(),
      ],
    );
  });
}

export function softDeleteCustomExercise(id: string): Promise<void> {
  return enqueueWrite(async (db) => {
    const now = Date.now();
    await db.runAsync(
      'UPDATE custom_exercises SET deleted_at = ?, updated_at = ?, dirty = 1 WHERE id = ?',
      [now, now, id],
    );
  });
}

export function saveActiveSession(session: ActiveSession): Promise<void> {
  return enqueueWrite(async (db) => {
    await db.runAsync(
      `INSERT OR REPLACE INTO active_session (id, session_json, updated_at)
       VALUES (1, ?, ?)`,
      [JSON.stringify(session), Date.now()],
    );
  });
}

export function clearActiveSession(): Promise<void> {
  return enqueueWrite(async (db) => {
    await db.runAsync('DELETE FROM active_session WHERE id = 1');
  });
}
