import type { StorageLoadResult, StorageMode, UserState } from "@/app/types/user-state";
import { migrateUserState } from "./migrate";
import { parseUserState } from "./schema";

/* ---------- Types and constants ---------- */

/** The small part of the Web Storage API that this app uses. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const STORAGE_KEY = "cyberpath:user-state";

/** Stored text longer than this is treated as corrupt instead of being parsed. */
export const MAX_STORED_LENGTH = 200_000;

export type SaveResult =
  | { saved: true }
  | { saved: false; reason: "memory-only" | "write-failed" | "invalid-state" };

export interface UserStateStorage {
  /** Reads, upgrades and checks the stored state. Never throws. */
  load(): StorageLoadResult;
  /** Checks and writes the state. Never throws. */
  save(state: UserState): SaveResult;
  /** Removes stored data. Never throws. */
  clear(): void;
  /** "memory-only" means progress is kept for this visit but not saved on this device. */
  getMode(): StorageMode;
}

export interface CreateStorageOptions {
  /**
   * undefined: use the browser's localStorage when it works.
   * null: behave as if storage is blocked.
   * An object: use it instead (for tests).
   */
  storage?: StorageLike | null;
  key?: string;
}

/* ---------- Browser storage ---------- */

/**
 * Returns window.localStorage if it exists and really works, otherwise null.
 * Reading localStorage can throw (blocked cookies, private modes), and writes can fail
 * when storage is full, so both are tested here instead of being assumed.
 */
export function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window === "undefined") return null;
    const storage = window.localStorage;
    const probeKey = `${STORAGE_KEY}:probe`;
    storage.setItem(probeKey, "1");
    storage.removeItem(probeKey);
    return storage;
  } catch {
    return null;
  }
}

/* ---------- Adapter ---------- */

/**
 * Safe storage for the learner's state.
 *
 * - Storage is looked up on first use, so creating the adapter is safe during server rendering.
 * - If storage is missing, blocked or full, the adapter switches to memory-only for the rest of
 *   the visit and the app keeps working.
 * - Corrupt data is reported but not deleted; the caller decides whether to replace it.
 */
export function createUserStateStorage(options: CreateStorageOptions = {}): UserStateStorage {
  const key = options.key ?? STORAGE_KEY;

  let resolved = false;
  let storage: StorageLike | null = null;
  let mode: StorageMode = "persistent";
  let memoryState: UserState | null = null;

  function ensure(): void {
    if (resolved) return;
    resolved = true;
    storage = options.storage === undefined ? getBrowserStorage() : options.storage;
    mode = storage ? "persistent" : "memory-only";
  }

  function shouldUseMemoryOnly(): void {
    mode = "memory-only";
  }

  function load(): StorageLoadResult {
    ensure();

    if (mode === "memory-only" || !storage) {
      return memoryState
        ? { kind: "ok", state: structuredClone(memoryState) }
        : { kind: "unavailable" };
    }

    let raw: string | null;
    try {
      raw = storage.getItem(key);
    } catch {
      shouldUseMemoryOnly();
      return { kind: "unavailable" };
    }

    if (raw === null) return { kind: "empty" };
    if (raw.length > MAX_STORED_LENGTH) return { kind: "corrupt", reason: "invalid-shape" };

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { kind: "corrupt", reason: "invalid-json" };
    }

    const migrated = migrateUserState(parsed);
    switch (migrated.kind) {
      case "ok":
        return { kind: "ok", state: migrated.state };
      case "migrated":
        return { kind: "migrated", state: migrated.state, fromVersion: migrated.fromVersion };
      case "corrupt":
        return { kind: "corrupt", reason: migrated.reason };
    }
  }

  function save(state: UserState): SaveResult {
    // Only clean, valid state is ever stored.
    const checked = parseUserState(state);
    if (!checked.ok) return { saved: false, reason: "invalid-state" };

    ensure();

    if (mode === "memory-only" || !storage) {
      memoryState = structuredClone(checked.state);
      return { saved: false, reason: "memory-only" };
    }

    try {
      storage.setItem(key, JSON.stringify(checked.state));
      return { saved: true };
    } catch {
      shouldUseMemoryOnly();
      memoryState = structuredClone(checked.state);
      return { saved: false, reason: "write-failed" };
    }
  }

  function clear(): void {
    ensure();
    memoryState = null;
    if (mode === "memory-only" || !storage) return;
    try {
      storage.removeItem(key);
    } catch {
      // Nothing more can be done; the next save will report any real problem.
    }
  }

  function getMode(): StorageMode {
    ensure();
    return mode;
  }

  return { load, save, clear, getMode };
}