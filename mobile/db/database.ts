import * as SQLite from 'expo-sqlite';
import type { Exercise, Muscle, TrackingType, DistanceUnit } from '../data/exercises';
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
};

export type InitialDbState = {
  profile: StoredProfile | null;
  plans: Plan[];
  history: WorkoutRecord[];
  hasMoreHistory: boolean;
  customExercises: Exercise[];
  activeSession: ActiveSession | null;
};

const INITIAL_HISTORY_LIMIT = 25;

const DB_NAME = 'hercules.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function enqueueWrite(task: (db: SQLite.SQLiteDatabase) => Promise<void>): Promise<void> {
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

export async function initDatabase(): Promise<void> {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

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
      name TEXT NOT NULL,
      exercises_json TEXT NOT NULL,
      last_used_at TEXT,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER,
      dirty INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS workout_history (
      id TEXT PRIMARY KEY,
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
}

type ProfileRow = {
  name: string;
  email: string;
  unit: string;
  height_cm: string;
  weight_val: string;
  rest_sec: string;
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

export async function loadInitialState(): Promise<InitialDbState> {
  const db = await getDb();

  const [v1Row, v2Row] = await Promise.all([
    db.getFirstAsync<{ value: string }>(
      "SELECT value FROM app_meta WHERE key = 'seeded_plans_v1'",
    ),
    db.getFirstAsync<{ value: string }>(
      "SELECT value FROM app_meta WHERE key = 'seeded_plans_v2'",
    ),
  ]);

  if (!v2Row) {
    const baseTime = Date.now();
    await db.withTransactionAsync(async () => {
      if (!v1Row) {
        const existingCount = await db.getFirstAsync<{ cnt: number }>(
          'SELECT COUNT(*) as cnt FROM plans',
        );
        if ((existingCount?.cnt ?? 0) === 0) {
          for (let i = 0; i < predefinedPlans.length; i++) {
            const plan = predefinedPlans[i];
            await db.runAsync(
              `INSERT OR IGNORE INTO plans
                (id, name, exercises_json, last_used_at, updated_at, deleted_at, dirty)
               VALUES (?, ?, ?, ?, ?, NULL, 1)`,
              [
                plan.id,
                plan.name,
                JSON.stringify(plan.exercises),
                plan.lastUsedAt,
                baseTime - i,
              ],
            );
          }
        }
      } else {
        for (let i = 0; i < predefinedPlans.length; i++) {
          const plan = predefinedPlans[i];
          await db.runAsync(
            `UPDATE plans
             SET name = ?, exercises_json = ?, updated_at = ?, dirty = 1
             WHERE id = ? AND deleted_at IS NULL`,
            [plan.name, JSON.stringify(plan.exercises), baseTime - i, plan.id],
          );
        }
      }
      await db.runAsync(
        "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seeded_plans_v1', '1')",
      );
      await db.runAsync(
        "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seeded_plans_v2', '1')",
      );
    });
  }

  const [profileRow, planRows, historyRows, customRows, sessionRow] =
    await Promise.all([
      db.getFirstAsync<ProfileRow>(
        'SELECT name, email, unit, height_cm, weight_val, rest_sec FROM profile WHERE id = 1',
      ),
      db.getAllAsync<PlanRow>(
        'SELECT id, name, exercises_json, last_used_at FROM plans WHERE deleted_at IS NULL ORDER BY updated_at DESC',
      ),
      db.getAllAsync<HistoryRow>(
        'SELECT id, plan_name, started_at, ended_at, exercise_log_json FROM workout_history WHERE deleted_at IS NULL ORDER BY ended_at DESC LIMIT ?',
        [INITIAL_HISTORY_LIMIT],
      ),
      db.getAllAsync<CustomExerciseRow>(
        'SELECT id, name, muscle, secondary_json, tracking_type, distance_unit FROM custom_exercises WHERE deleted_at IS NULL ORDER BY updated_at DESC',
      ),
      db.getFirstAsync<ActiveSessionRow>(
        'SELECT session_json FROM active_session WHERE id = 1',
      ),
    ]);

  const profile: StoredProfile | null = profileRow
    ? {
        name: profileRow.name,
        email: profileRow.email,
        unit: profileRow.unit === 'lb' ? 'lb' : 'kg',
        heightCm: profileRow.height_cm,
        weightVal: profileRow.weight_val,
        restSec: profileRow.rest_sec,
      }
    : null;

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
    profile,
    plans,
    history,
    hasMoreHistory: historyRows.length === INITIAL_HISTORY_LIMIT,
    customExercises,
    activeSession,
  };
}

export async function loadOlderHistory(
  beforeEndedAt: number,
  limit = 100,
): Promise<WorkoutRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<HistoryRow>(
    'SELECT id, plan_name, started_at, ended_at, exercise_log_json FROM workout_history WHERE deleted_at IS NULL AND ended_at < ? ORDER BY ended_at DESC LIMIT ?',
    [beforeEndedAt, limit],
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
  return enqueueWrite(async (db) => {
    await db.runAsync(
      `INSERT OR REPLACE INTO profile
        (id, name, email, unit, height_cm, weight_val, rest_sec, updated_at, dirty)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        profile.name,
        profile.email,
        profile.unit,
        profile.heightCm,
        profile.weightVal,
        profile.restSec,
        Date.now(),
      ],
    );
  });
}

export function upsertPlan(plan: Plan): Promise<void> {
  return enqueueWrite(async (db) => {
    await db.runAsync(
      `INSERT OR REPLACE INTO plans
        (id, name, exercises_json, last_used_at, updated_at, deleted_at, dirty)
       VALUES (?, ?, ?, ?, ?, NULL, 1)`,
      [
        plan.id,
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

export function insertWorkoutRecord(record: WorkoutRecord): Promise<void> {
  return enqueueWrite(async (db) => {
    await db.runAsync(
      `INSERT OR REPLACE INTO workout_history
        (id, plan_name, started_at, ended_at, exercise_log_json, updated_at, deleted_at, dirty)
       VALUES (?, ?, ?, ?, ?, ?, NULL, 1)`,
      [
        record.id,
        record.planName,
        record.startedAt,
        record.endedAt,
        JSON.stringify(record.exercises),
        Date.now(),
      ],
    );
  });
}

export function insertCustomExercise(exercise: Exercise): Promise<void> {
  return enqueueWrite(async (db) => {
    await db.runAsync(
      `INSERT OR REPLACE INTO custom_exercises
        (id, name, muscle, secondary_json, tracking_type, distance_unit, updated_at, deleted_at, dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, NULL, 1)`,
      [
        exercise.id,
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
