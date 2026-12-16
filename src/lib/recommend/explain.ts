import type { CareerSlug } from "@/app/types/content";
import type {
  OptionId,
  RoleScore,
  ScoreContribution,
  ScoreSource,
} from "@/app/types/quiz";
import { getQuizQuestion } from "@/data/quiz";

export interface MatchReason {
  questionId: ScoreSource;
  optionId: OptionId;
  /** The answer's label as shown in the quiz. */
  optionLabel: string;
  points: number;
  /** Plain-language sentence for the results screen. */
  text: string;
}

export interface MatchExplanation {
  roleId: CareerSlug;
  totalPoints: number;
  reasons: MatchReason[];
  summary: string;
}

/** Shown when every score is zero: contrasting examples, not ranked recommendations. */
export const NEUTRAL_RESULT_MESSAGE =
  "Your answers did not point to one direction yet, and that is completely fine. " +
  "These three roles show very different kinds of work. Explore them, or pick any role you like.";

function getOptionLabel(source: ScoreSource, optionId: OptionId): string {
  const question = getQuizQuestion(source);
  const option = question?.options.find((item) => item.id === optionId);
  return option?.label ?? optionId;
}

function describeContribution(
  contribution: ScoreContribution,
  optionLabel: string,
): string {
  const points = `+${contribution.points}`;

  switch (contribution.questionId) {
    case "interests":
      return `You said you are interested in "${optionLabel}" (${points}).`;
    case "work-style":
      return `You prefer "${optionLabel}" as a way of working (${points}).`;
    case "coding-comfort":
      return `You are comfortable with coding, which gives a small boost to roles that use more code (${points}).`;
  }
}

/** Explains a role's score using only the answers that actually contributed points. */
export function explainMatch(score: RoleScore): MatchExplanation {
  const reasons: MatchReason[] = score.contributions.map((contribution) => {
    const optionLabel = getOptionLabel(contribution.questionId, contribution.optionId);
    return {
      questionId: contribution.questionId,
      optionId: contribution.optionId,
      optionLabel,
      points: contribution.points,
      text: describeContribution(contribution, optionLabel),
    };
  });

  const count = reasons.length;
  const summary =
    count === 0
      ? "None of your answers pointed to this role, but you can still explore it."
      : `${count} of your answers pointed to this role (${score.total} ${
          score.total === 1 ? "point" : "points"
        }).`;

  return { roleId: score.roleId, totalPoints: score.total, reasons, summary };
}

export function explainMatches(scores: readonly RoleScore[]): MatchExplanation[] {
  return scores.map(explainMatch);
}