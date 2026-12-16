import { isCareerSlug } from "@/app/types/content";
import type {
  StorageLoadResult,
  StorageMode,
  UserState,
  UserStateAction,
  UserStateMeta,
} from "@/app/types/user-state";
import { createDefaultUserState } from "@/lib/storage/defaultState";
import {
  BUDGET_OPTIONS,
  MAX_COMPLETED_NODE_IDS,
  MAX_ID_LENGTH,
  THEME_OPTIONS,
  WEEKLY_HOURS_OPTIONS,
  parseQuizAnswers,
} from "@/lib/storage/schema";

/* ---------- Store ---------- */

/** The learner's saved state plus facts about how it was loaded. */
export interface UserStateStore {
  state: UserState;
  meta: UserStateMeta;
}

/**
 * The meta used before storage has been read. Storage is assumed to work until
 * hydration says otherwise, so the first render matches the server render.
 */
export const INITIAL_META: UserStateMeta = {
  hydration: "hydrating",
  storageMode: "persistent",
  recoveredFromCorruption: false,
};

export function createInitialStore(): UserStateStore {
  return { state: createDefaultUserState(), meta: { ...INITIAL_META } };
}

/* ---------- Loading ---------- */

/** Turns the result of reading storage into the action that hydrates the store. */
export function hydrateActionFromLoad(
  result: StorageLoadResult,
  storageMode: StorageMode,
): UserStateAction {
  switch (result.kind) {
    case "ok":
    case "migrated":
      return {
        type: "hydrate",
        state: result.state,
        meta: { storageMode, recoveredFromCorruption: false },
      };
    case "empty":
      return {
        type: "hydrate",
        state: createDefaultUserState(),
        meta: { storageMode, recoveredFromCorruption: false },
      };
    case "corrupt":
      return {
        type: "hydrate",
        state: createDefaultUserState(),
        meta: { storageMode, recoveredFromCorruption: true },
      };
    case "unavailable":
      return {
        type: "hydrate",
        state: createDefaultUserState(),
        meta: { storageMode: "memory-only", recoveredFromCorruption: false },
      };
  }
}

/**
 * Whether a change should be written to storage.
 * Not while loading, and not for actions that changed nothing.
 */
export function shouldSave(previous: UserStateStore, next: UserStateStore): boolean {
  return previous.meta.hydration === "ready" && next.state !== previous.state;
}

/* ---------- Reducer ---------- */

function isValidNodeId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= MAX_ID_LENGTH;
}

/**
 * Pure reducer for the learner's state.
 *
 * - Never changes its input, and never throws.
 * - Returns the same store object when an action changes nothing, so React can skip work
 *   and nothing is written to storage needlessly.
 * - Ignores values that are not allowed, even if a caller passes them by mistake.
 * - Never marks anything complete on its own.
 */
export function reduceUserState(store: UserStateStore, action: UserStateAction): UserStateStore {
  const { state } = store;

  switch (action.type) {
    case "hydrate":
      return { state: action.state, meta: { ...store.meta, ...action.meta, hydration: "ready" } };

    case "select-role": {
      const { role } = action;
      if (role !== null && !(typeof role === "string" && isCareerSlug(role))) return store;
      if (role === state.selectedRole) return store;
      // Foundation progress is shared between roles, so completed nodes are kept.
      return { ...store, state: { ...state, selectedRole: role } };
    }

    case "set-quiz-answers": {
      if (action.answers === null) {
        if (state.quizAnswers === null) return store;
        return { ...store, state: { ...state, quizAnswers: null } };
      }

      const answers = parseQuizAnswers(action.answers);
      if (!answers) return store;

      // Answered time and budget questions also set the plan's settings. Skipped ones change nothing.
      return {
        ...store,
        state: {
          ...state,
          quizAnswers: answers,
          weeklyHours: answers.weeklyHours ?? state.weeklyHours,
          budgetPreference: answers.budget ?? state.budgetPreference,
        },
      };
    }

    case "set-node-completed": {
      const { nodeId, completed } = action;
      if (!isValidNodeId(nodeId)) return store;

      const isDone = state.completedNodeIds.includes(nodeId);

      if (completed) {
        if (isDone || state.completedNodeIds.length >= MAX_COMPLETED_NODE_IDS) return store;
        return {
          ...store,
          state: { ...state, completedNodeIds: [...state.completedNodeIds, nodeId] },
        };
      }

      if (!isDone) return store;
      return {
        ...store,
        state: {
          ...state,
          completedNodeIds: state.completedNodeIds.filter((id) => id !== nodeId),
        },
      };
    }

    case "set-weekly-hours": {
      if (!WEEKLY_HOURS_OPTIONS.includes(action.hours)) return store;
      if (action.hours === state.weeklyHours) return store;
      return { ...store, state: { ...state, weeklyHours: action.hours } };
    }

    case "set-budget-preference": {
      if (!BUDGET_OPTIONS.includes(action.budget)) return store;
      if (action.budget === state.budgetPreference) return store;
      return { ...store, state: { ...state, budgetPreference: action.budget } };
    }

    case "set-theme": {
      if (!THEME_OPTIONS.includes(action.theme)) return store;
      if (action.theme === state.theme) return store;
      return { ...store, state: { ...state, theme: action.theme } };
    }

    case "reset": {
      if (action.scope === "progress") {
        if (state.completedNodeIds.length === 0) return store;
        return { ...store, state: { ...state, completedNodeIds: [] } };
      }
      if (action.scope === "all") {
        return { ...store, state: createDefaultUserState() };
      }
      return store;
    }
  }
}