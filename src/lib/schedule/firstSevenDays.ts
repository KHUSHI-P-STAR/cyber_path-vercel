import type { ResourceId } from "@/app/types/content";
import type {
  DayNumber,
  DayTask,
  FirstSevenDays,
  PlanDay,
  ScheduledTask,
  StudyPlan,
} from "@/app/types/plan";
import { getNode, getNodeResources, type ContentSelectors } from "@/lib/content/selectors";

/* ---------- Constants ---------- */

/** Longest a study session should aim to be, in hours, when choosing how many days to study. */
export const TARGET_SESSION_HOURS = 2;
/** At most six study days, so day 7 is always a rest day. */
export const MAX_STUDY_DAYS = 6;
/** Session lengths are rounded to this many minutes. */
const MINUTES_STEP = 15;

/** Which days of the week are study days, for each number of study days. Spaced out, with rest in between. */
const STUDY_DAY_PATTERNS: Record<number, readonly DayNumber[]> = {
  1: [1],
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 6],
  5: [1, 2, 3, 5, 6],
  6: [1, 2, 3, 4, 5, 6],
};

const DAY_NUMBERS: readonly DayNumber[] = [1, 2, 3, 4, 5, 6, 7];

/* ---------- Selectors the builder needs ---------- */

export type FirstSevenDaysSelectors = Pick<ContentSelectors, "getNode" | "getNodeResources">;

const defaultSelectors: FirstSevenDaysSelectors = { getNode, getNodeResources };

/* ---------- Helpers ---------- */

/** Task kinds that point the learner to the node's resources. */
function usesResources(task: ScheduledTask): boolean {
  return task.kind === "learn" || task.kind === "practice";
}

/**
 * Session lengths in minutes, as even as possible, in 15-minute steps.
 * They add up exactly to totalMinutes; any odd minutes go to the last session.
 */
function sessionLengths(totalMinutes: number, sessions: number): number[] {
  const units = Math.floor(totalMinutes / MINUTES_STEP);
  const leftoverMinutes = totalMinutes - units * MINUTES_STEP;
  const base = Math.floor(units / sessions);
  const extra = units % sessions;

  const lengths = Array.from(
    { length: sessions },
    (_, index) => (base + (index < extra ? 1 : 0)) * MINUTES_STEP,
  );
  lengths[sessions - 1] += leftoverMinutes;
  return lengths;
}

/* ---------- Builder ---------- */

/**
 * Spreads week one of a plan over seven days.
 * Study days are spaced out, short sessions are preferred, and day 7 is always a rest day.
 * Task order is kept, and a task that does not fit in one session continues on the next study day.
 */
export function buildFirstSevenDays(
  plan: StudyPlan,
  selectors: FirstSevenDaysSelectors = defaultSelectors,
): FirstSevenDays {
  const days: PlanDay[] = DAY_NUMBERS.map((dayNumber) => ({
    dayNumber,
    tasks: [],
    totalMinutes: 0,
  }));

  const weekOne = plan.weeks[0];
  if (!weekOne || weekOne.tasks.length === 0) {
    return { days, totalMinutes: 0 };
  }

  const taskMinutes = weekOne.tasks.map((task) => Math.round(task.hours * 60));
  const totalMinutes = taskMinutes.reduce((sum, minutes) => sum + minutes, 0);

  const studyDayCount = Math.min(
    MAX_STUDY_DAYS,
    Math.max(1, Math.ceil(weekOne.totalHours / TARGET_SESSION_HOURS)),
  );
  const studyDays = STUDY_DAY_PATTERNS[studyDayCount];
  const capacities = sessionLengths(totalMinutes, studyDayCount);

  const resourceIdsFor = (task: ScheduledTask): ResourceId[] => {
    if (!task.nodeId || !usesResources(task)) return [];
    const node = selectors.getNode(task.nodeId);
    if (!node) return [];
    return selectors.getNodeResources(node, plan.budgetPreference).map((resource) => resource.id);
  };

  let sessionIndex = 0;
  let sessionLeft = capacities[0];

  weekOne.tasks.forEach((task, taskIndex) => {
    let minutesLeft = taskMinutes[taskIndex];
    let isFirstChunk = true;

    while (minutesLeft > 0) {
      if (sessionLeft <= 0 && sessionIndex < studyDayCount - 1) {
        sessionIndex += 1;
        sessionLeft = capacities[sessionIndex];
      }

      // The last session absorbs anything left over, so no minutes are ever lost.
      const take = sessionIndex === studyDayCount - 1 ? minutesLeft : Math.min(minutesLeft, sessionLeft);
      const day = days[studyDays[sessionIndex] - 1];

      const dayTask: DayTask = {
        id: `${task.id}-day${day.dayNumber}`,
        nodeId: task.nodeId,
        title: isFirstChunk ? task.title : `${task.title} (continued)`,
        kind: task.kind,
        minutes: take,
        resourceIds: resourceIdsFor(task),
      };
      day.tasks.push(dayTask);
      day.totalMinutes += take;

      minutesLeft -= take;
      sessionLeft -= take;
      isFirstChunk = false;
    }
  });

  return {
    days,
    totalMinutes: days.reduce((sum, day) => sum + day.totalMinutes, 0),
  };
}