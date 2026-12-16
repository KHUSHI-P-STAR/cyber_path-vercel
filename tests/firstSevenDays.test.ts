import { describe, expect, it } from "vitest";
import type { Role, RoadmapNode, Resource } from "@/app/types/content";
import type { PlanInput } from "@/app/types/plan";
import { createContentSelectors, getRoleNodes } from "@/lib/content/selectors";
import { buildFirstSevenDays } from "@/lib/schedule/firstSevenDays";
import { generatePlan } from "@/lib/schedule/generatePlan";

function input(overrides: Partial<PlanInput> = {}): PlanInput {
  return {
    role: "soc",
    weeklyHours: 5,
    budgetPreference: "free-only",
    completedNodeIds: [],
    ...overrides,
  };
}

function firstWeek(weeklyHours: PlanInput["weeklyHours"]) {
  return buildFirstSevenDays(generatePlan(input({ weeklyHours })));
}

function studyDays(weeklyHours: PlanInput["weeklyHours"]) {
  return firstWeek(weeklyHours).days.filter((day) => day.tasks.length > 0);
}

describe("shape", () => {
  it.each([3, 5, 10, 15] as const)("always returns days 1 to 7 at %i hours a week", (weeklyHours) => {
    const { days } = firstWeek(weeklyHours);
    expect(days.map((day) => day.dayNumber)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it.each([3, 5, 10, 15] as const)("keeps day 7 as a rest day at %i hours a week", (weeklyHours) => {
    const { days } = firstWeek(weeklyHours);
    expect(days[6].tasks).toEqual([]);
    expect(days[6].totalMinutes).toBe(0);
  });

  it("uses more study days as the weekly hours grow", () => {
    expect(studyDays(3)).toHaveLength(2);
    expect(studyDays(5)).toHaveLength(3);
    expect(studyDays(10)).toHaveLength(5);
    expect(studyDays(15)).toHaveLength(6);
  });

  it("spreads study days out with rest days in between at 5 hours a week", () => {
    expect(studyDays(5).map((day) => day.dayNumber)).toEqual([1, 3, 5]);
  });
});

describe("minutes", () => {
  it.each([
    [3, 180],
    [5, 300],
    [10, 600],
    [15, 900],
  ] as const)("adds up to all of week one at %i hours a week", (weeklyHours, minutes) => {
    const result = firstWeek(weeklyHours);
    expect(result.totalMinutes).toBe(minutes);
    expect(result.days.reduce((sum, day) => sum + day.totalMinutes, 0)).toBe(minutes);
  });

  it("makes each day's total match its tasks", () => {
    for (const day of firstWeek(10).days) {
      expect(day.tasks.reduce((sum, task) => sum + task.minutes, 0)).toBe(day.totalMinutes);
    }
  });

  it("keeps sessions short and fairly even", () => {
    for (const weeklyHours of [3, 5, 10, 15] as const) {
      const lengths = studyDays(weeklyHours).map((day) => day.totalMinutes);
      expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(15);
      expect(Math.max(...lengths)).toBeLessThanOrEqual(150);
    }
  });
});

describe("order", () => {
  it("keeps the plan's task order across the days", () => {
    const plan = generatePlan(input({ weeklyHours: 10 }));
    const fromPlan = plan.weeks[0].tasks.map((task) => task.id);
    const fromDays = buildFirstSevenDays(plan)
      .days.flatMap((day) => day.tasks)
      .map((task) => task.id.replace(/-day\d$/, ""));
    expect([...new Set(fromDays)]).toEqual(fromPlan);
  });

  it("ends the week with reflection", () => {
    const days = studyDays(5);
    const lastTask = days[days.length - 1].tasks.at(-1);
    expect(lastTask?.kind).toBe("reflection");
  });

  it("gives every task a unique ID", () => {
    for (const weeklyHours of [3, 5, 10, 15] as const) {
      const ids = firstWeek(weeklyHours).days.flatMap((day) => day.tasks.map((task) => task.id));
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe("tasks that continue over several days", () => {
  it("marks later parts as continued and keeps the minutes", () => {
    const plan = generatePlan(input({ weeklyHours: 3 }));
    const tasks = buildFirstSevenDays(plan).days.flatMap((day) => day.tasks);
    const learn = tasks.filter((task) => task.nodeId === "found-f1" && task.kind === "learn");

    expect(learn).toHaveLength(2);
    expect(learn[0].title).toBe("Learn: Digital literacy");
    expect(learn[1].title).toBe("Learn: Digital literacy (continued)");
    expect(learn.reduce((sum, task) => sum + task.minutes, 0)).toBe(
      plan.weeks[0].tasks.find((task) => task.kind === "learn")!.hours * 60,
    );
  });
});

describe("resources", () => {
  it("points learning tasks to the node's resources", () => {
    const tasks = firstWeek(5).days.flatMap((day) => day.tasks);
    const learn = tasks.find((task) => task.nodeId === "found-f1" && task.kind === "learn");
    expect(learn?.resourceIds).toEqual(["cisco-skills-for-all", "linux-journey"]);
  });

  it("gives reflection no resources", () => {
    const reflections = firstWeek(5)
      .days.flatMap((day) => day.tasks)
      .filter((task) => task.kind === "reflection");
    expect(reflections.length).toBeGreaterThan(0);
    expect(reflections.every((task) => task.resourceIds.length === 0)).toBe(true);
  });
});

describe("nothing to schedule", () => {
  it("returns seven rest days when the roadmap is complete", () => {
    const everything = getRoleNodes("soc").map((node) => node.id);
    const result = buildFirstSevenDays(generatePlan(input({ completedNodeIds: everything })));
    expect(result.totalMinutes).toBe(0);
    expect(result.days).toHaveLength(7);
    expect(result.days.every((day) => day.tasks.length === 0)).toBe(true);
  });
});

/* ---------- Budget filter with small fake content ---------- */

describe("free-only budget", () => {
  const role: Role = {
    id: "soc",
    title: "Fake",
    summary: "s",
    dailyTasks: ["t"],
    codingLevel: "low",
    entryRoles: ["e"],
    stageIds: [],
    certifications: [],
    portfolio: { title: "p", description: "d", checklist: ["c"] },
    tags: [],
  };
  const node: RoadmapNode = {
    id: "s1",
    roleId: "shared",
    title: "Basics",
    description: "d",
    prerequisites: [],
    difficulty: "beginner",
    estimatedHours: 6,
    outcomes: ["o"],
    resources: ["r-free", "r-paid"],
    practice: "p",
    completionCriteria: ["c"],
  };
  const resource = (id: string, costType: Resource["costType"]): Resource => ({
    id,
    title: id,
    provider: "p",
    url: "https://example.com/",
    costType,
    level: "beginner",
    lastReviewed: "2026-12-04",
  });
  const fake = createContentSelectors({
    roles: [role],
    nodes: [node],
    resources: [resource("r-free", "free"), resource("r-paid", "paid")],
    certifications: [],
  });

  function learnTask(budget: PlanInput["budgetPreference"]) {
    const plan = generatePlan(input({ budgetPreference: budget }), fake);
    return buildFirstSevenDays(plan, fake)
      .days.flatMap((day) => day.tasks)
      .find((task) => task.kind === "learn");
  }

  it("hides paid resources", () => {
    expect(learnTask("free-only")?.resourceIds).toEqual(["r-free"]);
  });

  it("shows every resource when open to paid options", () => {
    expect(learnTask("open-to-paid")?.resourceIds).toEqual(["r-free", "r-paid"]);
  });
});