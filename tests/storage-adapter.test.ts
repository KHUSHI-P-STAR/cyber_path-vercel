import { describe, expect, it } from "vitest";
import type { UserState } from "@/app/types/user-state";
import {
  createUserStateStorage,
  getBrowserStorage,
  MAX_STORED_LENGTH,
  STORAGE_KEY,
  type StorageLike,
} from "@/lib/storage/adapter";
import { createDefaultUserState } from "@/lib/storage/defaultState";

/** An in-memory stand-in for localStorage that can be told to fail and that counts calls. */
function fakeStorage(
  initial: Record<string, string> = {},
  fail: { get?: boolean; set?: boolean; remove?: boolean } = {},
) {
  const data = new Map(Object.entries(initial));
  const calls = { get: 0, set: 0, remove: 0 };

  const storage: StorageLike = {
    getItem(key) {
      calls.get += 1;
      if (fail.get) throw new Error("blocked");
      return data.has(key) ? (data.get(key) as string) : null;
    },
    setItem(key, value) {
      calls.set += 1;
      if (fail.set) throw new Error("quota exceeded");
      data.set(key, value);
    },
    removeItem(key) {
      calls.remove += 1;
      if (fail.remove) throw new Error("blocked");
      data.delete(key);
    },
  };

  return { storage, data, calls };
}

function sampleState(): UserState {
  return {
    ...createDefaultUserState(),
    selectedRole: "vapt",
    completedNodeIds: ["found-f1", "found-f2"],
    weeklyHours: 10,
    theme: "dark",
  };
}

describe("load", () => {
  it("reports empty storage", () => {
    const { storage } = fakeStorage();
    expect(createUserStateStorage({ storage }).load()).toEqual({ kind: "empty" });
  });

  it("reads saved state", () => {
    const state = sampleState();
    const { storage } = fakeStorage({ [STORAGE_KEY]: JSON.stringify(state) });
    expect(createUserStateStorage({ storage }).load()).toEqual({ kind: "ok", state });
  });

  it("reports text that is not JSON", () => {
    const { storage } = fakeStorage({ [STORAGE_KEY]: "{not json" });
    expect(createUserStateStorage({ storage }).load()).toEqual({
      kind: "corrupt",
      reason: "invalid-json",
    });
  });

  it("reports JSON of the wrong shape", () => {
    for (const raw of ["[]", "{}", "42", "null", '"text"']) {
      const { storage } = fakeStorage({ [STORAGE_KEY]: raw });
      const result = createUserStateStorage({ storage }).load();
      expect(result).toEqual({ kind: "corrupt", reason: "invalid-shape" });
    }
  });

  it("reports data from a newer version as unknown", () => {
    const raw = JSON.stringify({ ...sampleState(), schemaVersion: 2 });
    const { storage } = fakeStorage({ [STORAGE_KEY]: raw });
    expect(createUserStateStorage({ storage }).load()).toEqual({
      kind: "corrupt",
      reason: "unknown-schema-version",
    });
  });

  it("does not parse text that is far too large", () => {
    const { storage } = fakeStorage({ [STORAGE_KEY]: "x".repeat(MAX_STORED_LENGTH + 1) });
    expect(createUserStateStorage({ storage }).load()).toEqual({
      kind: "corrupt",
      reason: "invalid-shape",
    });
  });

  it("leaves corrupt data in place for the caller to replace", () => {
    const { storage, data } = fakeStorage({ [STORAGE_KEY]: "{not json" });
    createUserStateStorage({ storage }).load();
    expect(data.get(STORAGE_KEY)).toBe("{not json");
  });

  it("cleans extra fields from stored data", () => {
    const raw = JSON.stringify({ ...sampleState(), injected: "x" });
    const { storage } = fakeStorage({ [STORAGE_KEY]: raw });
    const result = createUserStateStorage({ storage }).load();
    expect(result).toEqual({ kind: "ok", state: sampleState() });
  });

  it("uses a custom key", () => {
    const { storage } = fakeStorage({ other: JSON.stringify(sampleState()) });
    expect(createUserStateStorage({ storage, key: "other" }).load().kind).toBe("ok");
    expect(createUserStateStorage({ storage }).load().kind).toBe("empty");
  });
});

describe("save", () => {
  it("writes state that load can read back", () => {
    const { storage, data } = fakeStorage();
    const adapter = createUserStateStorage({ storage });

    expect(adapter.save(sampleState())).toEqual({ saved: true });
    expect(JSON.parse(data.get(STORAGE_KEY) as string)).toEqual(sampleState());
    expect(adapter.load()).toEqual({ kind: "ok", state: sampleState() });
    expect(adapter.getMode()).toBe("persistent");
  });

  it("stores only clean data", () => {
    const { storage, data } = fakeStorage();
    const dirty = { ...sampleState(), injected: "x" } as unknown as UserState;
    createUserStateStorage({ storage }).save(dirty);
    expect(data.get(STORAGE_KEY)).not.toContain("injected");
  });

  it("refuses invalid state and writes nothing", () => {
    const { storage, data, calls } = fakeStorage();
    const bad = { ...sampleState(), weeklyHours: 7 } as unknown as UserState;

    expect(createUserStateStorage({ storage }).save(bad)).toEqual({
      saved: false,
      reason: "invalid-state",
    });
    expect(data.size).toBe(0);
    expect(calls.set).toBe(0);
  });

  it("replaces corrupt data with a fresh state", () => {
    const { storage } = fakeStorage({ [STORAGE_KEY]: "{not json" });
    const adapter = createUserStateStorage({ storage });
    expect(adapter.load().kind).toBe("corrupt");
    adapter.save(createDefaultUserState());
    expect(adapter.load()).toEqual({ kind: "ok", state: createDefaultUserState() });
  });
});

describe("clear", () => {
  it("removes stored data", () => {
    const { storage, data } = fakeStorage({ [STORAGE_KEY]: JSON.stringify(sampleState()) });
    const adapter = createUserStateStorage({ storage });
    adapter.clear();
    expect(data.has(STORAGE_KEY)).toBe(false);
    expect(adapter.load()).toEqual({ kind: "empty" });
  });

  it("does not throw when removing fails", () => {
    const { storage } = fakeStorage({}, { remove: true });
    expect(() => createUserStateStorage({ storage }).clear()).not.toThrow();
  });
});

describe("when storage fails: memory-only mode", () => {
  it("switches to memory-only when a write fails, and keeps the state for the visit", () => {
    const { storage } = fakeStorage({}, { set: true });
    const adapter = createUserStateStorage({ storage });

    expect(adapter.getMode()).toBe("persistent");
    expect(adapter.save(sampleState())).toEqual({ saved: false, reason: "write-failed" });
    expect(adapter.getMode()).toBe("memory-only");
    expect(adapter.load()).toEqual({ kind: "ok", state: sampleState() });
  });

  it("stops trying to write once it is memory-only", () => {
    const { storage, calls } = fakeStorage({}, { set: true });
    const adapter = createUserStateStorage({ storage });

    adapter.save(sampleState());
    expect(calls.set).toBe(1);

    expect(adapter.save(sampleState())).toEqual({ saved: false, reason: "memory-only" });
    expect(calls.set).toBe(1);
  });

  it("reports unavailable when reading is blocked", () => {
    const { storage } = fakeStorage({}, { get: true });
    const adapter = createUserStateStorage({ storage });
    expect(adapter.load()).toEqual({ kind: "unavailable" });
    expect(adapter.getMode()).toBe("memory-only");
  });

  it("works with no storage at all", () => {
    const adapter = createUserStateStorage({ storage: null });

    expect(adapter.getMode()).toBe("memory-only");
    expect(adapter.load()).toEqual({ kind: "unavailable" });
    expect(adapter.save(sampleState())).toEqual({ saved: false, reason: "memory-only" });
    expect(adapter.load()).toEqual({ kind: "ok", state: sampleState() });
    expect(() => adapter.clear()).not.toThrow();
    expect(adapter.load()).toEqual({ kind: "unavailable" });
  });

  it("returns a copy of the in-memory state", () => {
    const adapter = createUserStateStorage({ storage: null });
    adapter.save(sampleState());

    const first = adapter.load();
    if (first.kind === "ok") first.state.completedNodeIds.push("changed");

    expect(adapter.load()).toEqual({ kind: "ok", state: sampleState() });
  });
});

describe("outside a browser", () => {
  it("finds no browser storage when there is no window", () => {
    expect(getBrowserStorage()).toBeNull();
  });

  it("falls back to memory-only by default", () => {
    const adapter = createUserStateStorage();
    expect(adapter.load()).toEqual({ kind: "unavailable" });
    expect(adapter.getMode()).toBe("memory-only");
  });
});