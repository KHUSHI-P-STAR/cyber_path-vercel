import type { CareerSlug } from "./content";

/* ---------- IDs and fixed value sets ---------- */

export type QuestionId =
  | "interests"
  | "work-style"
  | "coding-comfort"
  | "current-knowledge"
  | "weekly-hours"
  | "budget";

export type OptionId = string; // e.g. "investigating-alerts", "unsure"

export type CodingComfort = "none" | "learning" | "comfortable";

export type CurrentKnowledge =
  | "none"
  | "basic-it"
  | "networking-or-programming"
  | "security-experience";

export type WeeklyHours = 3 | 5 | 10 | 15;

export type BudgetPreference = "free-only" | "open-to-paid";

/* ---------- Question and option ---------- */

interface QuestionBase {
  id: QuestionId;
  prompt: string;
  helpText?: string;
  /** Glossary keys explained inline for unfamiliar terms. */
  glossaryTerms?: string[];
  /** Every question can be skipped. */
  skippable: true;
}

export interface ScoringOption {
  id: OptionId;
  label: string;
  description?: string;
  /** Roles that receive points when this option is chosen. */
  roleIds: CareerSlug[];
  /** "Unsure" option: selectable, but adds zero points. */
  isUnsure?: boolean;
}

/** Questions that add points to roles: interests (+3), work style (+2), coding comfort (+1). */
export interface ScoringQuestion extends QuestionBase {
  id: "interests" | "work-style" | "coding-comfort";
  selection: "single" | "multiple";
  /** Interests allow at most two selections. */
  maxSelections: number;
  pointsPerRole: number;
  options: ScoringOption[];
}

export interface SettingOption<TValue extends string | number> {
  id: OptionId;
  label: string;
  description?: string;
  value: TValue;
}

/** Questions that only change stage, schedule or resource filters; never role eligibility. */
export type SettingQuestion =
  | (QuestionBase & {
      id: "current-knowledge";
      options: SettingOption<CurrentKnowledge>[];
    })
  | (QuestionBase & {
      id: "weekly-hours";
      options: SettingOption<WeeklyHours>[];
    })
  | (QuestionBase & {
      id: "budget";
      options: SettingOption<BudgetPreference>[];
    });

export type QuizQuestion = ScoringQuestion | SettingQuestion;

/* ---------- User answers ---------- */

/** Skipped questions stay null (or an empty array for interests). */
export interface QuizAnswers {
  /** Selected option IDs, maximum two. */
  interests: OptionId[];
  workStyle: OptionId | null;
  codingComfort: CodingComfort | null;
  currentKnowledge: CurrentKnowledge | null;
  weeklyHours: WeeklyHours | null;
  budget: BudgetPreference | null;
}

/* ---------- Role scores ---------- */

export type ScoreSource = "interests" | "work-style" | "coding-comfort";

/** One answer that contributed points to a role; used to explain matches. */
export interface ScoreContribution {
  questionId: ScoreSource;
  optionId: OptionId;
  points: number;
}

export interface RoleScore {
  roleId: CareerSlug;
  total: number;
  interestPoints: number;
  workStylePoints: number;
  codingPoints: number;
  /** Number of selected interests that map to this role (first tie-breaker). */
  interestMatchCount: number;
  contributions: ScoreContribution[];
}

export type RoleScores = Record<CareerSlug, RoleScore>;

export interface RankedRoleScore extends RoleScore {
  /** 1-based position after sorting by score, interest match, then alphabetical. */
  rank: number;
}

/** Ranked top matches, or a neutral result when every score is zero. */
export type QuizResult =
  | { kind: "ranked"; topMatches: RankedRoleScore[]; allScores: RankedRoleScore[] }
  | { kind: "neutral"; exampleRoleIds: CareerSlug[] };