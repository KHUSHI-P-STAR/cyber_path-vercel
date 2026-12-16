import type { CareerSlug, NodeId } from "./content";
import type { BudgetPreference, QuizAnswers, WeeklyHours } from "./quiz";

/** Bump when the persisted shape changes; migrations key off this number. */
export const USER_STATE_SCHEMA_VERSION = 1;

export type ThemePreference = "light" | "dark" | "system";

/* ---------- Persisted state ---------- */

/** Everything stored in localStorage. Must stay JSON-serialisable (no Set/Date). */
export interface UserState {
  schemaVersion: number;
  selectedRole: CareerSlug | null;
  quizAnswers: QuizAnswers | null;
  /** Shared foundation progress persists across career paths. */
  completedNodeIds: NodeId[];
  weeklyHours: WeeklyHours;
  budgetPreference: BudgetPreference;
  theme: ThemePreference;
}

/* ---------- Loading from storage ---------- */

export type StorageCorruptionReason =
  | "invalid-json"
  | "invalid-shape"
  | "unknown-schema-version";

/** Result of reading and validating stored state; never throws. */
export type StorageLoadResult =
  | { kind: "empty" }
  | { kind: "ok"; state: UserState }
  | { kind: "migrated"; state: UserState; fromVersion: number }
  | { kind: "corrupt"; reason: StorageCorruptionReason }
  | { kind: "unavailable" };

/* ---------- Hydration-safe runtime state ---------- */

/** "hydrating": server/first render uses defaults; "ready": storage has been read on the client. */
export type HydrationStatus = "hydrating" | "ready";

/** "memory-only": storage blocked or failing; the app works but progress is not saved. */
export type StorageMode = "persistent" | "memory-only";

export interface UserStateMeta {
  hydration: HydrationStatus;
  storageMode: StorageMode;
  /** True when stored data was corrupt and was replaced with defaults. */
  recoveredFromCorruption: boolean;
}

/* ---------- Updates and reset ---------- */

/** "progress": clears completed nodes only. "all": restores every default (needs confirmation in UI). */
export type ResetScope = "progress" | "all";

export type UserStateAction =
  | { type: "hydrate"; state: UserState; meta: Partial<UserStateMeta> }
  | { type: "select-role"; role: CareerSlug | null }
  | { type: "set-quiz-answers"; answers: QuizAnswers | null }
  | { type: "set-node-completed"; nodeId: NodeId; completed: boolean }
  | { type: "set-weekly-hours"; hours: WeeklyHours }
  | { type: "set-budget-preference"; budget: BudgetPreference }
  | { type: "set-theme"; theme: ThemePreference }
  | { type: "reset"; scope: ResetScope };

export interface UserStateContextValue {
  state: UserState;
  meta: UserStateMeta;
  dispatch: (action: UserStateAction) => void;
}