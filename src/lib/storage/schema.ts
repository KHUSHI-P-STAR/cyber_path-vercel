import { isCareerSlug } from "@/app/types/content";
import type {
  BudgetPreference,
  CodingComfort,
  CurrentKnowledge,
  QuizAnswers,
  WeeklyHours,
} from "@/app/types/quiz";
import {
  USER_STATE_SCHEMA_VERSION,
  type StorageCorruptionReason,
  type ThemePreference,
  type UserState,
} from "@/app/types/user-state";
import { MAX_INTEREST_SELECTIONS } from "@/data/quiz";

/* ---------- Allowed values and limits ---------- */

export const WEEKLY_HOURS_OPTIONS: readonly WeeklyHours[] = [3, 5, 10, 15];
export const BUDGET_OPTIONS: readonly BudgetPreference[] = ["free-only", "open-to-paid"];
export const THEME_OPTIONS: readonly ThemePreference[] = ["light", "dark", "system"];
const CODING_COMFORT_OPTIONS: readonly CodingComfort[] = ["none", "learning", "comfortable"];
const CURRENT_KNOWLEDGE_OPTIONS: readonly CurrentKnowledge[] = [
  "none",
  "basic-it",
  "networking-or-programming",
  "security-experience",
];

/** Generous limits so that corrupt or hand-edited data cannot grow without bound. */
export const MAX_COMPLETED_NODE_IDS = 500;
export const MAX_ID_LENGTH = 100;

/* ---------- Result type ---------- */

export type ParseResult =
  | { ok: true; state: UserState }
  | { ok: false; reason: StorageCorruptionReason };

const invalid = (reason: StorageCorruptionReason): ParseResult => ({ ok: false, reason });

/* ---------- Small guards ---------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string | number>(options: readonly T[], value: unknown): value is T {
  return options.some((option) => option === value);
}

function isShortString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= MAX_ID_LENGTH;
}

/** An array of short, non-empty strings, within a size limit. */
function isStringList(value: unknown, maxLength: number): value is string[] {
  return Array.isArray(value) && value.length <= maxLength && value.every(isShortString);
}

function unique(values: readonly string[]): string[] {
  return [...new Set(values)];
}

/* ---------- Quiz answers ---------- */

/** Checks quiz answers and returns a clean copy, or undefined if they are not valid. */
export function parseQuizAnswers(value: unknown): QuizAnswers | undefined {
  if (!isRecord(value)) return undefined;

  const { interests, workStyle, codingComfort, currentKnowledge, weeklyHours, budget } = value;

  if (!isStringList(interests, MAX_INTEREST_SELECTIONS)) return undefined;
  if (workStyle !== null && !isShortString(workStyle)) return undefined;
  if (codingComfort !== null && !isOneOf(CODING_COMFORT_OPTIONS, codingComfort)) return undefined;
  if (currentKnowledge !== null && !isOneOf(CURRENT_KNOWLEDGE_OPTIONS, currentKnowledge)) {
    return undefined;
  }
  if (weeklyHours !== null && !isOneOf(WEEKLY_HOURS_OPTIONS, weeklyHours)) return undefined;
  if (budget !== null && !isOneOf(BUDGET_OPTIONS, budget)) return undefined;

  return {
    interests: unique(interests),
    workStyle,
    codingComfort,
    currentKnowledge,
    weeklyHours,
    budget,
  };
}

/* ---------- User state ---------- */

/**
 * Checks data that claims to be the current version of the user state.
 *
 * - Never throws, and never trusts the input.
 * - Returns a clean copy with only the known fields, so unexpected extra fields are dropped.
 * - Node IDs are only checked for shape, not against content, because content can change over time.
 */
export function parseUserState(value: unknown): ParseResult {
  if (!isRecord(value)) return invalid("invalid-shape");

  if (value.schemaVersion !== USER_STATE_SCHEMA_VERSION) {
    return invalid(
      typeof value.schemaVersion === "number" ? "unknown-schema-version" : "invalid-shape",
    );
  }

  const { selectedRole, quizAnswers, completedNodeIds, weeklyHours, budgetPreference, theme } =
    value;

  if (selectedRole !== null && !(typeof selectedRole === "string" && isCareerSlug(selectedRole))) {
    return invalid("invalid-shape");
  }
  if (!isStringList(completedNodeIds, MAX_COMPLETED_NODE_IDS)) return invalid("invalid-shape");
  if (!isOneOf(WEEKLY_HOURS_OPTIONS, weeklyHours)) return invalid("invalid-shape");
  if (!isOneOf(BUDGET_OPTIONS, budgetPreference)) return invalid("invalid-shape");
  if (!isOneOf(THEME_OPTIONS, theme)) return invalid("invalid-shape");

  let parsedQuizAnswers: QuizAnswers | null = null;
  if (quizAnswers !== null) {
    const parsed = parseQuizAnswers(quizAnswers);
    if (!parsed) return invalid("invalid-shape");
    parsedQuizAnswers = parsed;
  }

  return {
    ok: true,
    state: {
      schemaVersion: USER_STATE_SCHEMA_VERSION,
      selectedRole,
      quizAnswers: parsedQuizAnswers,
      completedNodeIds: unique(completedNodeIds),
      weeklyHours,
      budgetPreference,
      theme,
    },
  };
}