import type { CertificationOptionality, CodingLevel, CostType, Difficulty } from "@/app/types/content";
import type { BudgetPreference } from "@/app/types/quiz";

/** Plain-language labels for values stored in the content data. */
export const CODING_LEVEL_LABEL: Record<CodingLevel, string> = {
  low: "Little or no coding",
  "low-to-moderate": "Some scripting helps",
  moderate: "Regular scripting and tools",
  high: "Coding is central",
};

export const COST_LABEL: Record<CostType, string> = {
  free: "Free",
  paid: "Paid",
  mixed: "Free, with paid extras",
};

export const OPTIONALITY_LABEL: Record<CertificationOptionality, string> = {
  optional: "Optional",
  "later-career": "Later in your career",
  "employer-requested": "Some employers ask for it",
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const BUDGET_LABEL: Record<BudgetPreference, string> = {
  "free-only": "Free resources only",
  "open-to-paid": "Open to paid options",
};