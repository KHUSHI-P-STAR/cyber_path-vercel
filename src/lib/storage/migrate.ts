import {
  USER_STATE_SCHEMA_VERSION,
  type StorageCorruptionReason,
  type UserState,
} from "@/app/types/user-state";
import { parseUserState, type ParseResult } from "./schema";

/* ---------- Types ---------- */

/** Turns stored data of version N into data of version N + 1. Must be pure and must not throw. */
export type Migration = (state: Record<string, unknown>) => Record<string, unknown>;

/**
 * Migrations, keyed by the version they upgrade FROM.
 * When you raise USER_STATE_SCHEMA_VERSION, add a migration for the old version here.
 * There are none yet because version 1 is the first version.
 */
export const MIGRATIONS: Readonly<Record<number, Migration>> = {};

export interface MigrateOptions {
  /** Defaults to the app's current schema version. Mainly for tests. */
  currentVersion?: number;
  migrations?: Readonly<Record<number, Migration>>;
  /** Checks the finished data. Defaults to parseUserState. */
  parse?: (value: unknown) => ParseResult;
}

export type MigrateResult =
  | { kind: "ok"; state: UserState }
  | { kind: "migrated"; state: UserState; fromVersion: number }
  | { kind: "corrupt"; reason: StorageCorruptionReason };

const corrupt = (reason: StorageCorruptionReason): MigrateResult => ({ kind: "corrupt", reason });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/* ---------- Migration ---------- */

/**
 * Upgrades parsed JSON to the current schema, then checks it.
 *
 * - Never throws and never changes the input.
 * - Data from a newer version is treated as unknown, because an older app cannot read it safely.
 * - A missing migration step, or a migration that fails, counts as corrupt data.
 */
export function migrateUserState(value: unknown, options: MigrateOptions = {}): MigrateResult {
  const currentVersion = options.currentVersion ?? USER_STATE_SCHEMA_VERSION;
  const migrations = options.migrations ?? MIGRATIONS;
  const parse = options.parse ?? parseUserState;

  if (!isRecord(value)) return corrupt("invalid-shape");

  const version = value.schemaVersion;
  if (typeof version !== "number" || !Number.isInteger(version)) return corrupt("invalid-shape");
  if (version < 1 || version > currentVersion) return corrupt("unknown-schema-version");

  let working: unknown = value;

  if (version < currentVersion) {
    let record = structuredClone(value);

    for (let from = version; from < currentVersion; from += 1) {
      const migration = migrations[from];
      if (!migration) return corrupt("unknown-schema-version");

      try {
        const next = migration(record);
        if (!isRecord(next)) return corrupt("invalid-shape");
        // The version is always set here, so a migration cannot skip or repeat a step.
        record = { ...next, schemaVersion: from + 1 };
      } catch {
        return corrupt("invalid-shape");
      }
    }

    working = record;
  }

  const result = parse(working);
  if (!result.ok) return corrupt(result.reason);

  return version < currentVersion
    ? { kind: "migrated", state: result.state, fromVersion: version }
    : { kind: "ok", state: result.state };
}