import type {
  Certification,
  CareerSlug,
  NodeId,
  PortfolioProject,
  Resource,
  ResourceId,
} from "@/app/types/content";
import type { UserState } from "./user-state.ts";

/* ---------- Inputs ---------- */

export type PlanWeeklyHours = UserState["weeklyHours"];
export type PlanBudgetPreference = UserState["budgetPreference"];

/** Everything the scheduler needs; derived from user state. */
export interface PlanInput {
  role: CareerSlug;
  weeklyHours: PlanWeeklyHours;
  budgetPreference: PlanBudgetPreference;
  /** Nodes already completed; they are never silently added. */
  completedNodeIds: NodeId[];
}

/* ---------- Scheduled work ---------- */

/** Prerequisites come first, then practice and review. */
export type TaskKind = "learn" | "practice" | "review" | "reflection";

export interface TaskSplit {
  /** 1-based part number when a large node is split across weeks or days. */
  part: number;
  totalParts: number;
}

export interface ScheduledTask {
  id: string;
  /** Null for general tasks such as weekly reflection. */
  nodeId: NodeId | null;
  title: string;
  kind: TaskKind;
  hours: number;
  split: TaskSplit | null;
}

/* ---------- Week-by-week schedule ---------- */

export interface PlanWeek {
  /** 1-based. */
  weekNumber: number;
  tasks: ScheduledTask[];
  totalHours: number;
}

/** Planning guidance for one node: where it lands in the schedule. */
export interface PlanNodeTimeline {
  nodeId: NodeId;
  remainingHours: number;
  startWeek: number;
  endWeek: number;
}

export interface StudyPlan {
  role: CareerSlug;
  weeklyHours: PlanWeeklyHours;
  budgetPreference: PlanBudgetPreference;
  /** Remaining hours across the foundation and the selected role. */
  totalRemainingHours: number;
  /** Remaining hours divided by weekly availability, rounded up. */
  totalWeeks: number;
  weeks: PlanWeek[];
  nodeTimeline: PlanNodeTimeline[];
  /** Node IDs the learner has marked complete and that were excluded from the schedule. */
  completedNodeIds: NodeId[];
  /** True when nothing remains to schedule. */
  isComplete: boolean;
  /** Next recommended node, or null when complete. */
  nextNodeId: NodeId | null;
}

/* ---------- First seven days ---------- */

export type DayNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface DayTask {
  id: string;
  nodeId: NodeId | null;
  title: string;
  kind: TaskKind;
  minutes: number;
  resourceIds: ResourceId[];
}

export interface PlanDay {
  dayNumber: DayNumber;
  /** Empty array means a rest day. */
  tasks: DayTask[];
  totalMinutes: number;
}

export interface FirstSevenDays {
  days: PlanDay[];
  totalMinutes: number;
}

/* ---------- Export ---------- */

export type ExportFormat = "print" | "pdf";

export interface ExportReadiness {
  cvSkills: string[];
  interviewPrompts: string[];
  /** Entry-level job title search terms. */
  jobSearchTerms: string[];
}

export interface ExportProgress {
  completedNodeCount: number;
  totalNodeCount: number;
  remainingHours: number;
}

/** Client-side export payload; contains no personal data. */
export interface PlanExport {
  exportVersion: number;
  /** ISO timestamp. */
  generatedAt: string;
  role: {
    id: CareerSlug;
    title: string;
    summary: string;
  };
  settings: {
    weeklyHours: PlanWeeklyHours;
    budgetPreference: PlanBudgetPreference;
  };
  progress: ExportProgress;
  plan: StudyPlan;
  firstSevenDays: FirstSevenDays;
  /** Resources referenced by the first seven days and upcoming nodes. */
  resources: Resource[];
  /** Optional credentials only; never presented as mandatory. */
  certifications: Certification[];
  portfolio: PortfolioProject;
  readiness: ExportReadiness;
  /** Estimates are planning guidance, not guarantees. */
  disclaimer: string;
}
