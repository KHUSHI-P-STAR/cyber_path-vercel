import type {
  BudgetPreference,
  CodingComfort,
  CurrentKnowledge,
  OptionId,
  QuestionId,
  QuizAnswers,
  WeeklyHours,
} from "@/app/types/quiz";
import { MAX_INTEREST_SELECTIONS, QUIZ_QUESTIONS } from "@/data/quiz";
import { createEmptyQuizAnswers } from "@/lib/recommend";

/** The option IDs a learner picked on each question. Missing or empty means skipped. */
export type Selections = Partial<Record<QuestionId, OptionId[]>>;

interface AnyOption {
  id: string;
  value?: unknown;
}

/** Turns what was picked on screen into QuizAnswers. Unknown option IDs are ignored. */
export function answersFromSelections(selections: Selections): QuizAnswers {
  const answers = createEmptyQuizAnswers();

  for (const question of QUIZ_QUESTIONS) {
    const chosen = selections[question.id] ?? [];
    if (chosen.length === 0) continue;

    const options = question.options as readonly AnyOption[];
    const valueOf = (id: OptionId): unknown => {
      const option = options.find((item) => item.id === id);
      if (!option) return undefined;
      return option.value !== undefined ? option.value : option.id;
    };
    const first = valueOf(chosen[0]);

    switch (question.id) {
      case "interests":
        answers.interests = chosen
          .filter((id) => options.some((option) => option.id === id))
          .slice(0, MAX_INTEREST_SELECTIONS);
        break;
      case "work-style":
        if (typeof first === "string") answers.workStyle = first;
        break;
      case "coding-comfort":
        if (typeof first === "string") answers.codingComfort = first as CodingComfort;
        break;
      case "current-knowledge":
        if (typeof first === "string") answers.currentKnowledge = first as CurrentKnowledge;
        break;
      case "weekly-hours":
        if (typeof first === "number") answers.weeklyHours = first as WeeklyHours;
        break;
      case "budget":
        if (typeof first === "string") answers.budget = first as BudgetPreference;
        break;
    }
  }

  return answers;
}

export interface ToggleRules {
  multiple: boolean;
  /** Most options that can be picked at once. */
  max: number;
  /** An option that cannot be combined with others, such as "Unsure". */
  exclusiveId?: OptionId;
}

/** The new list of picked options after the learner selects or clears one. */
export function toggleOption(
  current: readonly OptionId[],
  optionId: OptionId,
  rules: ToggleRules,
): OptionId[] {
  if (!rules.multiple) return [optionId];
  if (current.includes(optionId)) return current.filter((id) => id !== optionId);
  if (optionId === rules.exclusiveId) return [optionId];

  const rest = current.filter((id) => id !== rules.exclusiveId);
  return rest.length >= rules.max ? rest : [...rest, optionId];
}