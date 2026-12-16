import { CAREER_SLUGS } from "@/app/types/content";
import type {
  OptionId,
  QuizAnswers,
  RoleScores,
  ScoreSource,
  ScoringOption,
  ScoringQuestion,
} from "@/app/types/quiz";
import { getQuizQuestion } from "@/data/quiz";

function createEmptyScores(): RoleScores {
  const scores = {} as RoleScores;
  for (const roleId of CAREER_SLUGS) {
    scores[roleId] = {
      roleId,
      total: 0,
      interestPoints: 0,
      workStylePoints: 0,
      codingPoints: 0,
      interestMatchCount: 0,
      contributions: [],
    };
  }
  return scores;
}

function getScoringQuestion(id: ScoreSource): ScoringQuestion {
  const question = getQuizQuestion(id);
  if (!question || !("pointsPerRole" in question)) {
    throw new Error(`Scoring question "${id}" is missing from quiz data.`);
  }
  return question;
}

function findOption(
  question: ScoringQuestion,
  optionId: OptionId | null,
): ScoringOption | undefined {
  if (optionId === null) return undefined;
  return question.options.find((option) => option.id === optionId);
}

/** Adds the question's points to every role the chosen option maps to. */
function awardOption(
  scores: RoleScores,
  source: ScoreSource,
  option: ScoringOption,
  points: number,
): void {
  for (const roleId of option.roleIds) {
    const score = scores[roleId];
    score.total += points;

    if (source === "interests") {
      score.interestPoints += points;
      score.interestMatchCount += 1;
    } else if (source === "work-style") {
      score.workStylePoints += points;
    } else {
      score.codingPoints += points;
    }

    score.contributions.push({ questionId: source, optionId: option.id, points });
  }
}

/**
 * Deterministic scoring: interests (+3), work style (+2), coding comfort (+1).
 * Skipped answers add nothing; Unsure and unknown option IDs add zero points.
 */
export function computeRoleScores(answers: QuizAnswers): RoleScores {
  const scores = createEmptyScores();

  /* Interests: valid IDs only, deduplicated, capped at maxSelections. */
  const interests = getScoringQuestion("interests");
  const validInterestIds = new Set(interests.options.map((option) => option.id));
  const selectedInterestIds = new Set<OptionId>();

  for (const optionId of answers.interests) {
    if (!validInterestIds.has(optionId)) continue;
    if (selectedInterestIds.size >= interests.maxSelections) break;
    selectedInterestIds.add(optionId);
  }

  for (const option of interests.options) {
    if (selectedInterestIds.has(option.id)) {
      awardOption(scores, "interests", option, interests.pointsPerRole);
    }
  }

  /* Work style */
  const workStyle = getScoringQuestion("work-style");
  const workStyleOption = findOption(workStyle, answers.workStyle);
  if (workStyleOption) {
    awardOption(scores, "work-style", workStyleOption, workStyle.pointsPerRole);
  }

  /* Coding comfort: only "comfortable" maps to roles; none/learning never exclude a role. */
  const coding = getScoringQuestion("coding-comfort");
  const codingOption = findOption(coding, answers.codingComfort);
  if (codingOption) {
    awardOption(scores, "coding-comfort", codingOption, coding.pointsPerRole);
  }

  return scores;
}

/** False when every role scored zero (all skipped, or only Unsure chosen). */
export function hasAnyPoints(scores: RoleScores): boolean {
  return Object.values(scores).some((score) => score.total > 0);
}