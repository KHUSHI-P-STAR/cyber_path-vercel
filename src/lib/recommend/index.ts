import type { CareerSlug } from "@/app/types/content";
import type { QuizAnswers, QuizResult } from "@/app/types/quiz";
import { rankRoleScores, getTopMatches } from "./rank";
import { computeRoleScores, hasAnyPoints } from "./score";

/** Contrasting examples shown when no answer pointed to any role. Not ranked. */
export const NEUTRAL_EXAMPLE_ROLE_IDS: readonly CareerSlug[] = ["soc", "grc", "appsec"];

/** A quiz with every question skipped. */
export function createEmptyQuizAnswers(): QuizAnswers {
  return {
    interests: [],
    workStyle: null,
    codingComfort: null,
    currentKnowledge: null,
    weeklyHours: null,
    budget: null,
  };
}

/**
 * Deterministic recommendation: same answers always give the same result.
 * Returns a neutral exploration result when every score is zero.
 */
export function recommendRoles(answers: QuizAnswers): QuizResult {
  const scores = computeRoleScores(answers);

  if (!hasAnyPoints(scores)) {
    return { kind: "neutral", exampleRoleIds: [...NEUTRAL_EXAMPLE_ROLE_IDS] };
  }

  const allScores = rankRoleScores(scores);
  return { kind: "ranked", topMatches: getTopMatches(allScores), allScores };
}

export { compareRoleScores, getTopMatches, rankRoleScores, TOP_MATCH_COUNT } from "./rank";
export { computeRoleScores, hasAnyPoints } from "./score";
export {
  explainMatch,
  explainMatches,
  NEUTRAL_RESULT_MESSAGE,
  type MatchExplanation,
  type MatchReason,
} from "./explain";