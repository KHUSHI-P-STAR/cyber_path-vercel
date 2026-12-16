import { describe, expect, it } from "vitest";
import { USER_STATE_SCHEMA_VERSION, type UserState } from "@/app/types/user-state";
import { MIGRATIONS, migrateUserState, type Migration } from "@/lib/storage/migrate";
import { createDefaultUserState } from "@/lib/storage/defaultState";
import type { ParseResult } from "@/lib/storage/schema";

/** A parser for tests that accepts any record, so migration logic can be tested alone. */
const acceptAnything = (value: unknown): ParseResult => ({ ok: true, state: value as UserState });

describe("current version", () => {
  it("accepts valid current data as it is", () => {
    const state = { ...createDefaultUserState(), selectedRole: "soc" as const };
    expect(migrateUserState(state)).toEqual({ kind: "ok", state });
  });

  it("reports why current-version data is invalid", () => {
    const result = migrateUserState({ ...createDefaultUserState(), theme: "blue" });
    expect(result).toEqual({ kind: "corrupt", reason: "invalid-shape" });
  });
});

describe("version checks", () => {
  it.each([null, undefined, 5, "text", []])("rejects %j as invalid shape", (value) => {
    expect(migrateUserState(value)).toEqual({ kind: "corrupt", reason: "invalid-shape" });
  });

  it.each([undefined, "1", 1.5, null, Number.NaN])(
    "rejects a schemaVersion of %j as invalid shape",
    (schemaVersion) => {
      const result = migrateUserState({ ...createDefaultUserState(), schemaVersion });
      expect(result).toEqual({ kind: "corrupt", reason: "invalid-shape" });
    },
  );

  it.each([0, -1, USER_STATE_SCHEMA_VERSION + 1, 999])(
    "treats version %i as unknown",
    (schemaVersion) => {
      const result = migrateUserState({ ...createDefaultUserState(), schemaVersion });
      expect(result).toEqual({ kind: "corrupt", reason: "unknown-schema-version" });
    },
  );
});

describe("the real migrations", () => {
  it("has a migration for every older version", () => {
    // Fails if someone raises USER_STATE_SCHEMA_VERSION without adding a migration.
    for (let from = 1; from < USER_STATE_SCHEMA_VERSION; from += 1) {
      expect(typeof MIGRATIONS[from]).toBe("function");
    }
  });
});

describe("upgrading older data", () => {
  const darkModeToTheme: Migration = (state) => {
    const { darkMode, ...rest } = state;
    return { ...rest, theme: darkMode ? "dark" : "light" };
  };

  it("applies one migration and reports where it started", () => {
    const old = { schemaVersion: 1, darkMode: true, name: "kept" };
    const result = migrateUserState(old, {
      currentVersion: 2,
      migrations: { 1: darkModeToTheme },
      parse: acceptAnything,
    });

    expect(result).toEqual({
      kind: "migrated",
      fromVersion: 1,
      state: { schemaVersion: 2, theme: "dark", name: "kept" },
    });
  });

  it("applies several migrations in order", () => {
    const order: number[] = [];
    const record =
      (step: number): Migration =>
      (state) => {
        order.push(step);
        return { ...state, [`step${step}`]: true };
      };

    const result = migrateUserState(
      { schemaVersion: 1 },
      {
        currentVersion: 4,
        migrations: { 1: record(1), 2: record(2), 3: record(3) },
        parse: acceptAnything,
      },
    );

    expect(order).toEqual([1, 2, 3]);
    expect(result).toEqual({
      kind: "migrated",
      fromVersion: 1,
      state: { schemaVersion: 4, step1: true, step2: true, step3: true },
    });
  });

  it("starts from the stored version, not from version 1", () => {
    const order: number[] = [];
    const record =
      (step: number): Migration =>
      (state) => {
        order.push(step);
        return state;
      };

    migrateUserState(
      { schemaVersion: 3 },
      {
        currentVersion: 4,
        migrations: { 1: record(1), 2: record(2), 3: record(3) },
        parse: acceptAnything,
      },
    );

    expect(order).toEqual([3]);
  });

  it("sets the version itself, so a migration cannot skip or repeat a step", () => {
    let seen: unknown;
    migrateUserState(
      { schemaVersion: 1 },
      {
        currentVersion: 2,
        migrations: { 1: (state) => ({ ...state, schemaVersion: 99 }) },
        parse: (value) => {
          seen = value;
          return acceptAnything(value);
        },
      },
    );
    expect(seen).toEqual({ schemaVersion: 2 });
  });

  it("does not change the data it was given", () => {
    const old = { schemaVersion: 1, darkMode: true, nested: { list: [1, 2] } };
    const before = JSON.stringify(old);

    migrateUserState(old, {
      currentVersion: 2,
      migrations: {
        1: (state) => {
          (state.nested as { list: number[] }).list.push(3);
          return state;
        },
      },
      parse: acceptAnything,
    });

    expect(JSON.stringify(old)).toBe(before);
  });

  it("checks the upgraded data and reports why it is invalid", () => {
    const result = migrateUserState(
      { schemaVersion: 1 },
      {
        currentVersion: 2,
        migrations: { 1: (state) => state },
        parse: () => ({ ok: false, reason: "invalid-shape" }),
      },
    );
    expect(result).toEqual({ kind: "corrupt", reason: "invalid-shape" });
  });
});

describe("migration failures", () => {
  it("treats a missing migration step as unknown", () => {
    const result = migrateUserState(
      { schemaVersion: 1 },
      { currentVersion: 3, migrations: { 1: (state) => state }, parse: acceptAnything },
    );
    expect(result).toEqual({ kind: "corrupt", reason: "unknown-schema-version" });
  });

  it("treats a migration that throws as corrupt data", () => {
    const result = migrateUserState(
      { schemaVersion: 1 },
      {
        currentVersion: 2,
        migrations: {
          1: () => {
            throw new Error("boom");
          },
        },
        parse: acceptAnything,
      },
    );
    expect(result).toEqual({ kind: "corrupt", reason: "invalid-shape" });
  });

  it("treats a migration that returns a non-object as corrupt data", () => {
    const result = migrateUserState(
      { schemaVersion: 1 },
      {
        currentVersion: 2,
        migrations: { 1: (() => "nope") as unknown as Migration },
        parse: acceptAnything,
      },
    );
    expect(result).toEqual({ kind: "corrupt", reason: "invalid-shape" });
  });
});