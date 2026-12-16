import type { NodeId, RoadmapNode } from "@/app/types/content";
import type {
  PlanInput,
  PlanNodeTimeline,
  PlanWeek,
  ScheduledTask,
  StudyPlan,
  TaskKind,
} from "@/app/types/plan";
import {
  getNextNode,
  getRemainingNodes,
  getRoleNodes,
  type ContentSelectors,
} from "@/lib/content/selectors";

/* ---------- Constants ---------- */

/** Weeks with at least this many hours end with one hour of reflection. */
export const REFLECTION_MIN_WEEKLY_HOURS = 5;
/** Nodes of at least this many hours finish with one hour of review. */
export const REVIEW_MIN_NODE_HOURS = 6;
/** Share of a node's time (after review) that goes to hands-on practice. */
export const PRACTICE_SHARE = 0.4;
export const REFLECTION_TITLE = "Weekly reflection";

export const PLANNING_GUIDANCE_NOTE =
  "These hours are planning estimates, not guarantees. Real progress depends on your background, your pace and how much you practise. Adjust the plan whenever your available time changes.";

/* ---------- Selectors the scheduler needs ---------- */

export type PlanSelectors = Pick<
  ContentSelectors,
  "getRoleNodes" | "getRemainingNodes" | "getNextNode"
>;

const defaultSelectors: PlanSelectors = { getRoleNodes, getRemainingNodes, getNextNode };

/* ---------- Helpers ---------- */

const EPS = 1e-9;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** A chunk of work before it is given an ID and split information. */
interface Draft {
  node: RoadmapNode;
  kind: TaskKind;
  hours: number;
}

/**
 * Splits a node's estimated hours into learning, practice and review.
 * Hours always add back up to the node's estimate.
 */
export function splitNodeHours(hours: number): {
  learn: number;
  practice: number;
  review: number;
} {
  const review = hours >= REVIEW_MIN_NODE_HOURS ? 1 : 0;
  const practice = Math.round((hours - review) * PRACTICE_SHARE);
  const learn = round2(hours - review - practice);
  return { learn, practice, review };
}

function taskTitle(kind: TaskKind, node: RoadmapNode): string {
  switch (kind) {
    case "learn":
      return `Learn: ${node.title}`;
    case "practice":
      return `Practice: ${node.title}`;
    case "review":
      return `Review: ${node.title}`;
    case "reflection":
      return REFLECTION_TITLE;
  }
}

/** Takes one hour from the end of a week and labels it reflection. The week's total does not change. */
function addReflection(week: Draft[]): void {
  const last = week[week.length - 1];
  if (!last || last.hours < 1 - EPS) return;

  if (last.hours > 1 + EPS) {
    last.hours = round2(last.hours - 1);
    week.push({ node: last.node, kind: "reflection", hours: 1 });
  } else {
    last.kind = "reflection";
  }
}

/* ---------- Plan generation ---------- */

/**
 * Builds a week-by-week plan for the nodes that are not yet completed.
 *
 * - Total weeks = remaining hours divided by weekly hours, rounded up.
 * - Prerequisites come first; within a node the order is learn, practice, review.
 * - Large nodes are split across weeks. Nothing is silently marked complete.
 * - With 5 or more hours a week, the last hour of each full week is reflection.
 *   It is part of the week's hours, so it never adds weeks.
 */
export function generatePlan(
  input: PlanInput,
  selectors: PlanSelectors = defaultSelectors,
): StudyPlan {
  const { role, weeklyHours, budgetPreference, completedNodeIds } = input;

  if (!Number.isFinite(weeklyHours) || weeklyHours <= 0) {
    throw new RangeError(`weeklyHours must be a positive number (got ${String(weeklyHours)}).`);
  }

  const done = new Set<NodeId>(completedNodeIds);
  const roadmapCompleted = selectors
    .getRoleNodes(role)
    .filter((node) => done.has(node.id))
    .map((node) => node.id);
  const remaining = selectors.getRemainingNodes(role, completedNodeIds);

  /* Fill each week up to its capacity, splitting work where it does not fit. */
  const draftWeeks: Draft[][] = [];
  let capacityLeft = 0;

  for (const node of remaining) {
    const { learn, practice, review } = splitNodeHours(node.estimatedHours);
    const segments: Draft[] = [
      { node, kind: "learn", hours: learn },
      { node, kind: "practice", hours: practice },
      { node, kind: "review", hours: review },
    ];

    for (const segment of segments) {
      let left = segment.hours;
      while (left > EPS) {
        if (capacityLeft <= EPS) {
          draftWeeks.push([]);
          capacityLeft = weeklyHours;
        }
        const take = round2(Math.min(left, capacityLeft));
        draftWeeks[draftWeeks.length - 1].push({ node, kind: segment.kind, hours: take });
        left = round2(left - take);
        capacityLeft = round2(capacityLeft - take);
      }
    }
  }

  if (weeklyHours >= REFLECTION_MIN_WEEKLY_HOURS) {
    for (const week of draftWeeks) addReflection(week);
  }

  /* Which weeks does each node appear in? Used for split labels and the timeline. */
  const nodeWeeks = new Map<NodeId, number[]>();
  draftWeeks.forEach((week, index) => {
    for (const draft of week) {
      const weeks = nodeWeeks.get(draft.node.id) ?? [];
      if (!weeks.includes(index + 1)) weeks.push(index + 1);
      nodeWeeks.set(draft.node.id, weeks);
    }
  });

  const weeks: PlanWeek[] = draftWeeks.map((week, index) => {
    const weekNumber = index + 1;
    const tasks: ScheduledTask[] = week.map((draft) => {
      const nodeWeekList = nodeWeeks.get(draft.node.id) ?? [weekNumber];
      return {
        id:
          draft.kind === "reflection"
            ? `reflection-w${weekNumber}`
            : `${draft.node.id}-${draft.kind}-w${weekNumber}`,
        nodeId: draft.node.id,
        title: taskTitle(draft.kind, draft.node),
        kind: draft.kind,
        hours: draft.hours,
        split:
          nodeWeekList.length > 1
            ? { part: nodeWeekList.indexOf(weekNumber) + 1, totalParts: nodeWeekList.length }
            : null,
      };
    });

    return {
      weekNumber,
      tasks,
      totalHours: round2(tasks.reduce((sum, task) => sum + task.hours, 0)),
    };
  });

  const nodeTimeline: PlanNodeTimeline[] = remaining.map((node) => {
    const weekList = nodeWeeks.get(node.id) ?? [];
    return {
      nodeId: node.id,
      remainingHours: node.estimatedHours,
      startWeek: weekList.length > 0 ? Math.min(...weekList) : 0,
      endWeek: weekList.length > 0 ? Math.max(...weekList) : 0,
    };
  });

  return {
    role,
    weeklyHours,
    budgetPreference,
    totalRemainingHours: round2(remaining.reduce((sum, node) => sum + node.estimatedHours, 0)),
    totalWeeks: weeks.length,
    weeks,
    nodeTimeline,
    completedNodeIds: roadmapCompleted,
    isComplete: remaining.length === 0,
    nextNodeId: selectors.getNextNode(role, completedNodeIds)?.id ?? null,
  };
}