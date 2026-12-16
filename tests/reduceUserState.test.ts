import { describe, expect, it } from "vitest";
import type { QuizAnswers } from "@/app/types/quiz";
import type { UserState, UserStateAction } from "@/app/types/user-state";
import {
  createInitialStore,
  hydrateActionFromLoad,
  reduceUserState,
  shouldSave,
  type UserStateStore,
} from "@/lib/state/reduceUserState";
import { createDefaultUserState } from "@/lib/storage/defaultState";
import { MAX_COMPLETED_NODE_IDS, MAX_ID_LENGTH, parseUserState } from "@/lib/storage/schema";

/* ---------- Helpers ---------- */

function readyStore(overrides: Partial<UserState> = {}): UserStateStore {
  const store = createInitialStore();
  return {
    state: { ...store.state, ...overrides },
    meta: { ...store.meta, hydration: "ready" },
  };
}

function run(store: UserStateStore, ...actions: UserStateAction[]): UserStateStore {
  return actions.reduce(reduceUserState, store);
}

function deepFreeze<T>(value: T): T {
  if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

function answers(overrides: Partial<QuizAnswers> = {}): QuizAnswers {
  return {
    interests: ["investigating-alerts"],
    workStyle: "monitoring-and-responding",
    codingComfort: "learning",
    currentKnowledge: "basic-it",
    weeklyHours: null,
    budget: null,
    ...overrides,
  };
}

/* ---------- Start and hydration ---------- */

describe("initial store", () => {
  it("starts with default state while storage is still being read", () => {
    const store = createInitialStore();
    expect(store.state).toEqual(createDefaultUserState());
    expect(store.meta).toEqual({
      hydration: "hydrating",
      storageMode: "persistent",
      recoveredFromCorruption: false,
    });
  });

  it("returns a new store each time", () => {
    const first = createInitialStore();
    first.state.completedNodeIds.push("found-f1");
    expect(createInitialStore().state.completedNodeIds).toEqual([]);
  });
});

describe("hydrate", () => {
  it("replaces the state and marks the store ready", () => {
    const loaded = { ...createDefaultUserState(), selectedRole: "cloud" as const };
    const next = reduceUserState(createInitialStore(), {
      type: "hydrate",
      state: loaded,
      meta: { storageMode: "memory-only" },
    });

    expect(next.state).toBe(loaded);
    expect(next.meta).toEqual({
      hydration: "ready",
      storageMode: "memory-only",
      recoveredFromCorruption: false,
    });
  });

  it("keeps meta it was not told to change", () => {
    const store = { ...createInitialStore(), meta: { ...createInitialStore().meta, recoveredFromCorruption: true } };
    const next = reduceUserState(store, { type: "hydrate", state: createDefaultUserState(), meta: {} });
    expect(next.meta.recoveredFromCorruption).toBe(true);
    expect(next.meta.hydration).toBe("ready");
  });
});

describe("hydrateActionFromLoad", () => {
  const saved = { ...createDefaultUserState(), selectedRole: "dfir" as const };

  it("uses saved state for ok and migrated results", () => {
    for (const result of [
      { kind: "ok", state: saved } as const,
      { kind: "migrated", state: saved, fromVersion: 1 } as const,
    ]) {
      expect(hydrateActionFromLoad(result, "persistent")).toEqual({
        type: "hydrate",
        state: saved,
        meta: { storageMode: "persistent", recoveredFromCorruption: false },
      });
    }
  });

  it("starts fresh when nothing was saved", () => {
    expect(hydrateActionFromLoad({ kind: "empty" }, "persistent")).toEqual({
      type: "hydrate",
      state: createDefaultUserState(),
      meta: { storageMode: "persistent", recoveredFromCorruption: false },
    });
  });

  it("starts fresh and flags recovery when saved data was corrupt", () => {
    expect(hydrateActionFromLoad({ kind: "corrupt", reason: "invalid-json" }, "persistent")).toEqual({
      type: "hydrate",
      state: createDefaultUserState(),
      meta: { storageMode: "persistent", recoveredFromCorruption: true },
    });
  });

  it("starts fresh in memory-only mode when storage is unavailable", () => {
    expect(hydrateActionFromLoad({ kind: "unavailable" }, "persistent")).toEqual({
      type: "hydrate",
      state: createDefaultUserState(),
      meta: { storageMode: "memory-only", recoveredFromCorruption: false },
    });
  });
});

/* ---------- Role ---------- */

describe("select-role", () => {
  it("chooses a role", () => {
    const next = run(readyStore(), { type: "select-role", role: "vapt" });
    expect(next.state.selectedRole).toBe("vapt");
  });

  it("keeps completed nodes and quiz answers when the role changes", () => {
    const store = readyStore({
      selectedRole: "soc",
      completedNodeIds: ["found-f1", "found-f2"],
      quizAnswers: answers(),
    });
    const next = run(store, { type: "select-role", role: "vapt" });
    expect(next.state.completedNodeIds).toEqual(["found-f1", "found-f2"]);
    expect(next.state.quizAnswers).toEqual(answers());
  });

  it("can clear the role", () => {
    const next = run(readyStore({ selectedRole: "soc" }), { type: "select-role", role: null });
    expect(next.state.selectedRole).toBeNull();
  });

  it("changes nothing for the same role", () => {
    const store = readyStore({ selectedRole: "soc" });
    expect(run(store, { type: "select-role", role: "soc" })).toBe(store);
  });

  it("ignores a role that does not exist", () => {
    const store = readyStore();
    expect(run(store, { type: "select-role", role: "hacker" as never })).toBe(store);
    expect(run(store, { type: "select-role", role: 5 as never })).toBe(store);
  });
});

/* ---------- Quiz answers ---------- */

describe("set-quiz-answers", () => {
  it("stores clean answers", () => {
    const next = run(readyStore(), {
      type: "set-quiz-answers",
      answers: answers({ interests: ["a", "a"] }),
    });
    expect(next.state.quizAnswers?.interests).toEqual(["a"]);
  });

  it("applies answered hours and budget to the plan settings", () => {
    const next = run(readyStore(), {
      type: "set-quiz-answers",
      answers: answers({ weeklyHours: 10, budget: "open-to-paid" }),
    });
    expect(next.state.weeklyHours).toBe(10);
    expect(next.state.budgetPreference).toBe("open-to-paid");
  });

  it("leaves the settings alone when those questions were skipped", () => {
    const store = readyStore({ weeklyHours: 15, budgetPreference: "open-to-paid" });
    const next = run(store, { type: "set-quiz-answers", answers: answers() });
    expect(next.state.weeklyHours).toBe(15);
    expect(next.state.budgetPreference).toBe("open-to-paid");
  });

  it("clears answers without touching the settings", () => {
    const store = readyStore({ quizAnswers: answers({ weeklyHours: 10 }), weeklyHours: 10 });
    const next = run(store, { type: "set-quiz-answers", answers: null });
    expect(next.state.quizAnswers).toBeNull();
    expect(next.state.weeklyHours).toBe(10);
  });

  it("changes nothing when clearing answers that are already empty", () => {
    const store = readyStore();
    expect(run(store, { type: "set-quiz-answers", answers: null })).toBe(store);
  });

  it("ignores invalid answers", () => {
    const store = readyStore();
    const tooMany = answers({ interests: ["a", "b", "c"] });
    const badHours = { ...answers(), weeklyHours: 7 } as unknown as QuizAnswers;
    expect(run(store, { type: "set-quiz-answers", answers: tooMany })).toBe(store);
    expect(run(store, { type: "set-quiz-answers", answers: badHours })).toBe(store);
    expect(run(store, { type: "set-quiz-answers", answers: "x" as never })).toBe(store);
  });
});

/* ---------- Completed nodes ---------- */

describe("set-node-completed", () => {
  it("marks a node complete, keeping order", () => {
    const next = run(
      readyStore(),
      { type: "set-node-completed", nodeId: "found-f1", completed: true },
      { type: "set-node-completed", nodeId: "found-f2", completed: true },
    );
    expect(next.state.completedNodeIds).toEqual(["found-f1", "found-f2"]);
  });

  it("changes nothing when the node is already complete", () => {
    const store = readyStore({ completedNodeIds: ["found-f1"] });
    expect(run(store, { type: "set-node-completed", nodeId: "found-f1", completed: true })).toBe(
      store,
    );
  });

  it("marks a node not complete", () => {
    const store = readyStore({ completedNodeIds: ["found-f1", "found-f2"] });
    const next = run(store, { type: "set-node-completed", nodeId: "found-f1", completed: false });
    expect(next.state.completedNodeIds).toEqual(["found-f2"]);
  });

  it("changes nothing when un-completing a node that is not complete", () => {
    const store = readyStore();
    expect(run(store, { type: "set-node-completed", nodeId: "found-f1", completed: false })).toBe(
      store,
    );
  });

  it("does not check prerequisites, so learners can record knowledge they already have", () => {
    const next = run(readyStore(), { type: "set-node-completed", nodeId: "found-f4", completed: true });
    expect(next.state.completedNodeIds).toEqual(["found-f4"]);
  });

  it("ignores IDs that are empty, too long or not text", () => {
    const store = readyStore();
    for (const nodeId of ["", "x".repeat(MAX_ID_LENGTH + 1), 5, null]) {
      expect(
        run(store, { type: "set-node-completed", nodeId: nodeId as never, completed: true }),
      ).toBe(store);
    }
  });

  it("stops adding at the size limit", () => {
    const full = Array.from({ length: MAX_COMPLETED_NODE_IDS }, (_, index) => `id-${index}`);
    const store = readyStore({ completedNodeIds: full });
    expect(run(store, { type: "set-node-completed", nodeId: "one-more", completed: true })).toBe(
      store,
    );
  });
});

/* ---------- Settings ---------- */

describe("settings", () => {
  it("sets weekly hours", () => {
    expect(run(readyStore(), { type: "set-weekly-hours", hours: 15 }).state.weeklyHours).toBe(15);
  });

  it("ignores hours that are not offered and repeats of the same value", () => {
    const store = readyStore({ weeklyHours: 5 });
    expect(run(store, { type: "set-weekly-hours", hours: 7 as never })).toBe(store);
    expect(run(store, { type: "set-weekly-hours", hours: 5 })).toBe(store);
  });

  it("sets the budget preference", () => {
    const next = run(readyStore(), { type: "set-budget-preference", budget: "open-to-paid" });
    expect(next.state.budgetPreference).toBe("open-to-paid");
  });

  it("ignores a budget that is not offered and repeats of the same value", () => {
    const store = readyStore();
    expect(run(store, { type: "set-budget-preference", budget: "free" as never })).toBe(store);
    expect(run(store, { type: "set-budget-preference", budget: "free-only" })).toBe(store);
  });

  it("sets the theme", () => {
    expect(run(readyStore(), { type: "set-theme", theme: "dark" }).state.theme).toBe("dark");
  });

  it("ignores a theme that is not offered and repeats of the same value", () => {
    const store = readyStore();
    expect(run(store, { type: "set-theme", theme: "blue" as never })).toBe(store);
    expect(run(store, { type: "set-theme", theme: "system" })).toBe(store);
  });
});

/* ---------- Reset ---------- */

describe("reset", () => {
  const busy = () =>
    readyStore({
      selectedRole: "grc",
      quizAnswers: answers(),
      completedNodeIds: ["found-f1", "found-f2"],
      weeklyHours: 15,
      budgetPreference: "open-to-paid",
      theme: "dark",
    });

  it("progress clears completed nodes and keeps everything else", () => {
    const next = run(busy(), { type: "reset", scope: "progress" });
    expect(next.state).toEqual({ ...busy().state, completedNodeIds: [] });
  });

  it("progress changes nothing when there is no progress", () => {
    const store = readyStore();
    expect(run(store, { type: "reset", scope: "progress" })).toBe(store);
  });

  it("all restores every default", () => {
    const next = run(busy(), { type: "reset", scope: "all" });
    expect(next.state).toEqual(createDefaultUserState());
  });

  it("all keeps the facts about how storage was loaded", () => {
    const store = busy();
    store.meta = { hydration: "ready", storageMode: "memory-only", recoveredFromCorruption: true };
    const next = run(store, { type: "reset", scope: "all" });
    expect(next.meta).toEqual(store.meta);
  });

  it("ignores an unknown scope", () => {
    const store = busy();
    expect(run(store, { type: "reset", scope: "everything" as never })).toBe(store);
  });
});

/* ---------- Saving ---------- */

describe("shouldSave", () => {
  it("is false while storage is still being read", () => {
    const loading = createInitialStore();
    const next = reduceUserState(loading, { type: "set-theme", theme: "dark" });
    expect(shouldSave(loading, next)).toBe(false);
  });

  it("is false right after hydration, so loaded data is not written straight back", () => {
    const loading = createInitialStore();
    const next = reduceUserState(loading, {
      type: "hydrate",
      state: createDefaultUserState(),
      meta: {},
    });
    expect(shouldSave(loading, next)).toBe(false);
  });

  it("is true when something changed after hydration", () => {
    const before = readyStore();
    const after = reduceUserState(before, { type: "select-role", role: "soc" });
    expect(shouldSave(before, after)).toBe(true);
  });

  it("is false when an action changed nothing", () => {
    const before = readyStore();
    const after = reduceUserState(before, { type: "set-theme", theme: "system" });
    expect(shouldSave(before, after)).toBe(false);
  });
});

/* ---------- Purity and safety ---------- */

describe("purity", () => {
  it("never changes the store it was given", () => {
    const store = deepFreeze(
      readyStore({
        selectedRole: "soc",
        quizAnswers: answers(),
        completedNodeIds: ["found-f1"],
      }),
    );

    const actions: UserStateAction[] = [
      { type: "select-role", role: "vapt" },
      { type: "set-quiz-answers", answers: answers({ weeklyHours: 3 }) },
      { type: "set-node-completed", nodeId: "found-f2", completed: true },
      { type: "set-node-completed", nodeId: "found-f1", completed: false },
      { type: "set-weekly-hours", hours: 10 },
      { type: "set-budget-preference", budget: "open-to-paid" },
      { type: "set-theme", theme: "light" },
      { type: "reset", scope: "progress" },
      { type: "reset", scope: "all" },
    ];

    for (const action of actions) {
      expect(() => reduceUserState(store, action)).not.toThrow();
    }
  });

  it("keeps the meta object when only the state changes", () => {
    const before = readyStore();
    const after = reduceUserState(before, { type: "select-role", role: "soc" });
    expect(after.meta).toBe(before.meta);
  });

  it("always produces state that storage would accept", () => {
    const actions: UserStateAction[] = [
      { type: "select-role", role: "cloud" },
      { type: "set-quiz-answers", answers: answers({ interests: ["a", "b"], weeklyHours: 10, budget: "free-only" }) },
      { type: "set-node-completed", nodeId: "found-f1", completed: true },
      { type: "set-node-completed", nodeId: "found-f2", completed: true },
      { type: "set-weekly-hours", hours: 3 },
      { type: "set-budget-preference", budget: "open-to-paid" },
      { type: "set-theme", theme: "dark" },
      { type: "set-node-completed", nodeId: "found-f1", completed: false },
      { type: "select-role", role: null },
      { type: "reset", scope: "progress" },
      { type: "set-quiz-answers", answers: null },
      { type: "reset", scope: "all" },
    ];

    let store = readyStore();
    for (const action of actions) {
      store = reduceUserState(store, action);
      expect(parseUserState(store.state).ok).toBe(true);
    }
  });
});