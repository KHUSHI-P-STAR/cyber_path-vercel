import { USER_STATE_SCHEMA_VERSION, type UserState } from "@/app/types/user-state";

/** Weekly study hours used until the learner picks their own. */
export const DEFAULT_WEEKLY_HOURS = 5;

/**
 * A fresh user state, used on first visit, after a reset, and when stored data is unusable.
 * Returns a new object every time, so callers can never share or change a common copy.
 */
export function createDefaultUserState(): UserState {
  return {
    schemaVersion: USER_STATE_SCHEMA_VERSION,
    selectedRole: null,
    quizAnswers: null,
    completedNodeIds: [],
    weeklyHours: DEFAULT_WEEKLY_HOURS,
    budgetPreference: "free-only",
    theme: "system",
  };
}