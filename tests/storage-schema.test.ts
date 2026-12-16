import { describe, expect, it } from "vitest";
import { USER_STATE_SCHEMA_VERSION, type UserState } from "@/app/types/user-state";
import { createDefaultUserState, DEFAULT_WEEKLY_HOURS } from "@/lib/storage/defaultState";
import {
  MAX_COMPLETED_NODE_IDS,
  MAX_ID_LENGTH,
  parseUserState,
} from "@/lib/storage/schema";

function fullState(): UserState {
  return {
    schemaVersion: USER_STATE_SCHEMA_VERSION,
    selectedRole: "soc",
    quizAnswers: {
      interests: ["investigating-alerts", "tracking-adversaries"],
      workStyle: "monitoring-and-responding",
      codingComfort: "learning",
      currentKnowledge: "basic-it",
      weeklyHours: 10,
      budget: "open-to-paid",
    },
    completedNodeIds: ["found-f1", "found-f2"],
    weeklyHours: 10,
    budgetPreference: "open-to-paid",
    theme: "dark",
  };
}

/** A valid state, with one field replaced, as untrusted input. */
function withField(field: string, value: unknown): Record<string, unknown> {
  return { ...fullState(), [field]: value };
}

function reasonFor(value: unknown): string | undefined {
  const result = parseUserState(value);
  return result.ok ? undefined : result.reason;
}

describe("createDefaultUserState", () => {
  it("starts empty with sensible defaults", () => {
    expect(createDefaultUserState()).toEqual({
      schemaVersion: USER_STATE_SCHEMA_VERSION,
      selectedRole: null,
      quizAnswers: null,
      completedNodeIds: [],
      weeklyHours: DEFAULT_WEEKLY_HOURS,
      budgetPreference: "free-only",
      theme: "system",
    });
  });

  it("returns a new object every time", () => {
    const first = createDefaultUserState();
    first.completedNodeIds.push("found-f1");
    expect(createDefaultUserState().completedNodeIds).toEqual([]);
  });

  it("passes its own validation", () => {
    const result = parseUserState(createDefaultUserState());
    expect(result).toEqual({ ok: true, state: createDefaultUserState() });
  });
});

describe("parseUserState: valid data", () => {
  it("accepts a complete state unchanged", () => {
    expect(parseUserState(fullState())).toEqual({ ok: true, state: fullState() });
  });

  it("accepts a state without quiz answers or a chosen role", () => {
    const state = { ...fullState(), selectedRole: null, quizAnswers: null };
    expect(parseUserState(state)).toEqual({ ok: true, state });
  });

  it("accepts quiz answers that were skipped", () => {
    const skipped = {
      interests: [],
      workStyle: null,
      codingComfort: null,
      currentKnowledge: null,
      weeklyHours: null,
      budget: null,
    };
    const result = parseUserState(withField("quizAnswers", skipped));
    expect(result.ok).toBe(true);
  });

  it("keeps node IDs it does not recognise, because content can change", () => {
    const result = parseUserState(withField("completedNodeIds", ["old-node-id", "found-f1"]));
    expect(result.ok && result.state.completedNodeIds).toEqual(["old-node-id", "found-f1"]);
  });

  it("accepts every allowed value for hours, budget and theme", () => {
    for (const weeklyHours of [3, 5, 10, 15]) {
      expect(parseUserState(withField("weeklyHours", weeklyHours)).ok).toBe(true);
    }
    for (const budgetPreference of ["free-only", "open-to-paid"]) {
      expect(parseUserState(withField("budgetPreference", budgetPreference)).ok).toBe(true);
    }
    for (const theme of ["light", "dark", "system"]) {
      expect(parseUserState(withField("theme", theme)).ok).toBe(true);
    }
  });
});

describe("parseUserState: cleaning", () => {
  it("removes repeated node IDs and keeps the original order", () => {
    const result = parseUserState(withField("completedNodeIds", ["b", "a", "b", "a", "c"]));
    expect(result.ok && result.state.completedNodeIds).toEqual(["b", "a", "c"]);
  });

  it("drops fields it does not know about", () => {
    const result = parseUserState({ ...fullState(), isAdmin: true, notes: "hello" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(Object.keys(result.state).sort()).toEqual(
        [
          "budgetPreference",
          "completedNodeIds",
          "quizAnswers",
          "schemaVersion",
          "selectedRole",
          "theme",
          "weeklyHours",
        ].sort(),
      );
    }
  });

  it("is not affected by a __proto__ key in parsed JSON", () => {
    const hostile = JSON.parse(
      `{"__proto__":{"polluted":true},"schemaVersion":1,"selectedRole":null,"quizAnswers":null,"completedNodeIds":[],"weeklyHours":5,"budgetPreference":"free-only","theme":"system"}`,
    );
    const result = parseUserState(hostile);
    expect(result.ok).toBe(true);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    if (result.ok) expect("polluted" in result.state).toBe(false);
  });

  it("does not change the input", () => {
    const input = fullState();
    input.completedNodeIds = ["a", "a"];
    const before = JSON.stringify(input);
    parseUserState(input);
    expect(JSON.stringify(input)).toBe(before);
  });

  it("returns a copy, not the same object", () => {
    const input = fullState();
    const result = parseUserState(input);
    expect(result.ok && result.state.completedNodeIds).not.toBe(input.completedNodeIds);
  });
});

describe("parseUserState: rejected data", () => {
  it.each([null, undefined, 5, "text", true, []])("rejects %j as the whole state", (value) => {
    expect(reasonFor(value)).toBe("invalid-shape");
  });

  it("rejects a missing or non-numeric version as invalid shape", () => {
    const withoutVersion: Record<string, unknown> = { ...fullState() };
    delete withoutVersion.schemaVersion;
    expect(reasonFor(withoutVersion)).toBe("invalid-shape");
    expect(reasonFor(withField("schemaVersion", "1"))).toBe("invalid-shape");
    expect(reasonFor(withField("schemaVersion", null))).toBe("invalid-shape");
  });

  it("rejects a version number it does not know", () => {
    expect(reasonFor(withField("schemaVersion", 0))).toBe("unknown-schema-version");
    expect(reasonFor(withField("schemaVersion", 2))).toBe("unknown-schema-version");
    expect(reasonFor(withField("schemaVersion", 999))).toBe("unknown-schema-version");
  });

  it.each([
    ["selectedRole", "hacker"],
    ["selectedRole", 7],
    ["selectedRole", undefined],
    ["weeklyHours", 7],
    ["weeklyHours", "5"],
    ["weeklyHours", null],
    ["budgetPreference", "free"],
    ["budgetPreference", null],
    ["theme", "blue"],
    ["theme", null],
    ["completedNodeIds", "found-f1"],
    ["completedNodeIds", null],
    ["completedNodeIds", [1, 2]],
    ["completedNodeIds", ["found-f1", null]],
    ["completedNodeIds", [""]],
    ["quizAnswers", "answers"],
    ["quizAnswers", undefined],
  ])("rejects %s set to %j", (field, value) => {
    expect(reasonFor(withField(field, value))).toBe("invalid-shape");
  });

  it("rejects too many or too long node IDs", () => {
    const tooMany = Array.from({ length: MAX_COMPLETED_NODE_IDS + 1 }, (_, index) => `id-${index}`);
    expect(reasonFor(withField("completedNodeIds", tooMany))).toBe("invalid-shape");
    expect(reasonFor(withField("completedNodeIds", ["x".repeat(MAX_ID_LENGTH + 1)]))).toBe(
      "invalid-shape",
    );
    expect(parseUserState(withField("completedNodeIds", ["x".repeat(MAX_ID_LENGTH)])).ok).toBe(true);
  });

  it.each([
    ["interests", ["a", "b", "c"]],
    ["interests", "a"],
    ["interests", [1]],
    ["workStyle", 3],
    ["workStyle", ""],
    ["codingComfort", "expert"],
    ["currentKnowledge", "wizard"],
    ["weeklyHours", 7],
    ["budget", "free"],
  ])("rejects quiz answers with %s set to %j", (field, value) => {
    const answers = { ...fullState().quizAnswers, [field]: value };
    expect(reasonFor(withField("quizAnswers", answers))).toBe("invalid-shape");
  });
});