import { describe, expect, it } from "vitest";
import type { PlanInput, StudyPlan } from "@/app/types/plan";
import { getRoleNodes } from "@/lib/content/selectors";
import {
  generatePlan,
  REFLECTION_TITLE,
  splitNodeHours,
} from "@/lib/schedule/generatePlan";

const FOUNDATION_IDS = ["found-f1", "found-f2", "found-f3", "found-f4", "found-f5", "found-f6"];

function input(overrides: Partial<PlanInput> = {}): PlanInput {
  return {
    role: "soc",
    weeklyHours: 5,
    budgetPreference: "free-only",
    completedNodeIds: [],
    ...overrides,
  };
}

function scheduledHours(plan: StudyPlan): number {
  return plan.weeks.reduce((sum, week) => sum + week.totalHours, 0);
}

function allTasks(plan: StudyPlan) {
  return plan.weeks.flatMap((week) => week.tasks);
}

describe("splitNodeHours", () => {
  it("always adds back up to the node's hours", () => {
    for (const hours of [1, 4, 6, 8, 10, 12, 14, 16, 20]) {
      const { learn, practice, review } = splitNodeHours(hours);
      expect(learn + practice + review).toBeCloseTo(hours, 5);
      expect(learn).toBeGreaterThan(0);
    }
  });

  it("adds a review hour only to larger nodes", () => {
    expect(splitNodeHours(4).review).toBe(0);
    expect(splitNodeHours(8).review).toBe(1);
  });
});

describe("weeks needed", () => {
  it.each([3, 5, 10, 15] as const)("rounds remaining hours up at %i hours a week", (weeklyHours) => {
    const plan = generatePlan(input({ weeklyHours }));
    // foundation 66h + SOC 54h
    expect(plan.totalRemainingHours).toBe(120);
    expect(plan.totalWeeks).toBe(Math.ceil(120 / weeklyHours));
    expect(plan.weeks).toHaveLength(plan.totalWeeks);
  });

  it("schedules exactly the remaining hours, no more and no less", () => {
    for (const weeklyHours of [3, 5, 10, 15] as const) {
      const plan = generatePlan(input({ weeklyHours }));
      expect(scheduledHours(plan)).toBeCloseTo(plan.totalRemainingHours, 5);
    }
  });

  it("never schedules more than the weekly hours, and fills every week but the last", () => {
    for (const weeklyHours of [3, 5, 10, 15] as const) {
      const plan = generatePlan(input({ weeklyHours }));
      plan.weeks.forEach((week, index) => {
        expect(week.totalHours).toBeLessThanOrEqual(weeklyHours + 1e-9);
        if (index < plan.weeks.length - 1) {
          expect(week.totalHours).toBeCloseTo(weeklyHours, 5);
        }
      });
    }
  });

  it("rounds a partial last week up", () => {
    // 54h at 5h a week is 10.8 weeks
    const plan = generatePlan(input({ completedNodeIds: FOUNDATION_IDS }));
    expect(plan.totalRemainingHours).toBe(54);
    expect(plan.totalWeeks).toBe(11);
    expect(plan.weeks[10].totalHours).toBeCloseTo(4, 5);
  });
});

describe("order", () => {
  it("schedules prerequisites first", () => {
    const plan = generatePlan(input());
    const firstSeen: string[] = [];
    for (const task of allTasks(plan)) {
      if (task.nodeId && !firstSeen.includes(task.nodeId)) firstSeen.push(task.nodeId);
    }
    expect(firstSeen).toEqual(getRoleNodes("soc").map((node) => node.id));
  });

  it("does learning, then practice, then review within a node", () => {
    const plan = generatePlan(input({ weeklyHours: 3 }));
    const kinds = allTasks(plan)
      .filter((task) => task.nodeId === "found-f2" && task.kind !== "reflection")
      .map((task) => task.kind);
    expect(kinds.indexOf("learn")).toBeLessThan(kinds.indexOf("practice"));
    expect(kinds.lastIndexOf("practice")).toBeLessThan(kinds.indexOf("review"));
  });
});

describe("reflection", () => {
  it("ends week one with one hour of reflection at 5 hours a week", () => {
    const [weekOne] = generatePlan(input()).weeks;
    expect(weekOne.totalHours).toBe(5);
    const last = weekOne.tasks[weekOne.tasks.length - 1];
    expect(last).toMatchObject({ kind: "reflection", hours: 1, title: REFLECTION_TITLE });
    expect(weekOne.tasks[0]).toMatchObject({ kind: "learn", nodeId: "found-f1", hours: 4 });
  });

  it("adds no reflection at 3 hours a week", () => {
    const plan = generatePlan(input({ weeklyHours: 3 }));
    expect(allTasks(plan).some((task) => task.kind === "reflection")).toBe(false);
  });

  it("adds one reflection to every full week at 10 and 15 hours a week", () => {
    for (const weeklyHours of [10, 15] as const) {
      const plan = generatePlan(input({ weeklyHours }));
      for (const week of plan.weeks.slice(0, -1)) {
        expect(week.tasks.filter((task) => task.kind === "reflection")).toHaveLength(1);
      }
    }
  });
});

describe("splitting large nodes", () => {
  it("splits a node across weeks and numbers the parts", () => {
    // found-f1 is 8h; at 3h a week it spans weeks 1 to 3
    const plan = generatePlan(input({ weeklyHours: 3 }));
    const f1Tasks = allTasks(plan).filter((task) => task.nodeId === "found-f1");
    expect(f1Tasks.length).toBeGreaterThan(1);
    for (const task of f1Tasks) {
      expect(task.split?.totalParts).toBe(3);
    }
    const parts = [...new Set(f1Tasks.map((task) => task.split?.part))];
    expect(parts).toEqual([1, 2, 3]);
  });

  it("leaves split empty when a node fits in one week", () => {
    const plan = generatePlan(input({ weeklyHours: 15 }));
    const f1Tasks = allTasks(plan).filter((task) => task.nodeId === "found-f1");
    expect(f1Tasks.every((task) => task.split === null)).toBe(true);
  });

  it("gives every task a unique ID", () => {
    for (const weeklyHours of [3, 5, 10, 15] as const) {
      const ids = allTasks(generatePlan(input({ weeklyHours }))).map((task) => task.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe("timeline", () => {
  it("gives every remaining node a start and end week", () => {
    const plan = generatePlan(input({ weeklyHours: 3 }));
    expect(plan.nodeTimeline).toHaveLength(10);
    for (const entry of plan.nodeTimeline) {
      expect(entry.startWeek).toBeGreaterThanOrEqual(1);
      expect(entry.endWeek).toBeGreaterThanOrEqual(entry.startWeek);
    }
    const first = plan.nodeTimeline[0];
    expect(first).toMatchObject({ nodeId: "found-f1", startWeek: 1, endWeek: 3 });
  });
});

describe("progress already made", () => {
  it("leaves out completed nodes and starts with the next one", () => {
    const plan = generatePlan(input({ completedNodeIds: FOUNDATION_IDS }));
    expect(plan.completedNodeIds).toEqual(FOUNDATION_IDS);
    expect(plan.nextNodeId).toBe("soc-b1");
    expect(plan.nodeTimeline[0]).toMatchObject({ nodeId: "soc-b1", startWeek: 1 });
    expect(allTasks(plan).every((task) => !task.nodeId?.startsWith("found-"))).toBe(true);
  });

  it("returns an empty, complete plan when the roadmap is finished", () => {
    const everything = getRoleNodes("soc").map((node) => node.id);
    const plan = generatePlan(input({ completedNodeIds: everything }));
    expect(plan).toMatchObject({
      isComplete: true,
      totalWeeks: 0,
      totalRemainingHours: 0,
      weeks: [],
      nodeTimeline: [],
      nextNodeId: null,
    });
  });

  it("ignores unknown IDs and nodes from other roles", () => {
    const plan = generatePlan(input({ completedNodeIds: ["vapt-a1", "does-not-exist"] }));
    expect(plan.completedNodeIds).toEqual([]);
    expect(plan.totalRemainingHours).toBe(120);
  });

  it("does not mark anything complete on its own", () => {
    const plan = generatePlan(input());
    expect(plan.completedNodeIds).toEqual([]);
    expect(plan.isComplete).toBe(false);
    expect(plan.nextNodeId).toBe("found-f1");
  });
});

describe("settings", () => {
  it("carries the role, hours and budget preference into the plan", () => {
    const plan = generatePlan(input({ role: "vapt", weeklyHours: 10, budgetPreference: "open-to-paid" }));
    expect(plan).toMatchObject({ role: "vapt", weeklyHours: 10, budgetPreference: "open-to-paid" });
    expect(plan.totalRemainingHours).toBe(66 + 56);
  });

  it("rejects hours that are not a positive number", () => {
    expect(() => generatePlan(input({ weeklyHours: 0 as never }))).toThrow(RangeError);
    expect(() => generatePlan(input({ weeklyHours: Number.NaN as never }))).toThrow(RangeError);
  });
});