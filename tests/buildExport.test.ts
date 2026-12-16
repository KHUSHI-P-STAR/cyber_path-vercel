import { describe, expect, it } from "vitest";
import type { PlanInput } from "@/app/types/plan";
import { getReadiness } from "@/data/readiness";
import { getRoleNodes } from "@/lib/content/selectors";
import { buildPlanExport, EXPORT_VERSION, getExportFileName } from "@/lib/export/buildExport";

const NOW = new Date("2026-12-06T10:30:00.000Z");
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

describe("contents", () => {
  it("describes the role, settings and progress", () => {
    const result = buildPlanExport(input(), NOW);

    expect(result.exportVersion).toBe(EXPORT_VERSION);
    expect(result.generatedAt).toBe("2026-12-06T10:30:00.000Z");
    expect(result.role).toMatchObject({ id: "soc", title: "SOC / Blue Team" });
    expect(result.role.summary).toContain("SOC analyst");
    expect(result.settings).toEqual({ weeklyHours: 5, budgetPreference: "free-only" });
    expect(result.progress).toEqual({
      completedNodeCount: 0,
      totalNodeCount: 10,
      remainingHours: 120,
    });
  });

  it("includes the plan and the first seven days", () => {
    const result = buildPlanExport(input(), NOW);
    expect(result.plan.totalWeeks).toBe(24);
    expect(result.plan.weeks).toHaveLength(24);
    expect(result.firstSevenDays.days).toHaveLength(7);
    expect(result.firstSevenDays.totalMinutes).toBe(300);
  });

  it("includes the role's optional certifications, portfolio and readiness help", () => {
    const result = buildPlanExport(input(), NOW);
    expect(result.certifications.map((cert) => cert.id)).toEqual([
      "comptia-security-plus",
      "btl1",
      "microsoft-sc-200",
    ]);
    expect(result.certifications.every((cert) => cert.optionality !== undefined)).toBe(true);
    expect(result.portfolio.title).toBe("Synthetic incident investigation");
    expect(result.readiness).toEqual(getReadiness("soc"));
  });

  it("says estimates are guidance and promises nothing", () => {
    const { disclaimer } = buildPlanExport(input(), NOW);
    expect(disclaimer).toContain("planning estimates");
    expect(disclaimer).toContain("promises");
  });
});

describe("resources", () => {
  it("includes every resource used in the first seven days", () => {
    const result = buildPlanExport(input(), NOW);
    const exportedIds = new Set(result.resources.map((resource) => resource.id));
    const usedIds = result.firstSevenDays.days.flatMap((day) =>
      day.tasks.flatMap((task) => task.resourceIds),
    );
    expect(usedIds.length).toBeGreaterThan(0);
    for (const id of usedIds) expect(exportedIds.has(id)).toBe(true);
  });

  it("lists each resource once, with an https link", () => {
    const { resources } = buildPlanExport(input(), NOW);
    const ids = resources.map((resource) => resource.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(resources.every((resource) => resource.url.startsWith("https://"))).toBe(true);
  });

  it("leaves out resources that only belong to completed nodes", () => {
    const result = buildPlanExport(input({ completedNodeIds: FOUNDATION_IDS }), NOW);
    const ids = result.resources.map((resource) => resource.id);
    expect(ids).toContain("wazuh-docs");
    expect(ids).not.toContain("cisco-skills-for-all");
    expect(ids).not.toContain("python-docs-tutorial");
  });
});

describe("progress made", () => {
  it("counts completed nodes and remaining hours", () => {
    const result = buildPlanExport(input({ completedNodeIds: FOUNDATION_IDS }), NOW);
    expect(result.progress).toEqual({
      completedNodeCount: 6,
      totalNodeCount: 10,
      remainingHours: 54,
    });
    expect(result.plan.nextNodeId).toBe("soc-b1");
  });

  it("still exports sensible content when the roadmap is complete", () => {
    const everything = getRoleNodes("soc").map((node) => node.id);
    const result = buildPlanExport(input({ completedNodeIds: everything }), NOW);

    expect(result.plan.isComplete).toBe(true);
    expect(result.plan.weeks).toEqual([]);
    expect(result.firstSevenDays.totalMinutes).toBe(0);
    expect(result.resources).toEqual([]);
    expect(result.progress.remainingHours).toBe(0);
    expect(result.certifications).toHaveLength(3);
    expect(result.portfolio.checklist.length).toBeGreaterThan(0);
  });
});

describe("safety and shape", () => {
  it("holds no personal data", () => {
    const result = buildPlanExport(input(), NOW);
    expect(Object.keys(result).sort()).toEqual(
      [
        "certifications",
        "disclaimer",
        "exportVersion",
        "firstSevenDays",
        "generatedAt",
        "plan",
        "portfolio",
        "progress",
        "readiness",
        "resources",
        "role",
        "settings",
      ].sort(),
    );
    expect(JSON.stringify(result)).not.toMatch(/quizAnswers|email|password/i);
  });

  it("survives a round trip through JSON", () => {
    const result = buildPlanExport(input(), NOW);
    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
  });

  it("is a snapshot: changing the export does not change the content", () => {
    const first = buildPlanExport(input(), NOW);
    first.readiness.cvSkills.push("Something added by mistake");
    first.portfolio.checklist.length = 0;

    const second = buildPlanExport(input(), NOW);
    expect(second.readiness.cvSkills).not.toContain("Something added by mistake");
    expect(second.portfolio.checklist.length).toBeGreaterThan(0);
  });

  it("rejects a role that does not exist", () => {
    expect(() => buildPlanExport(input({ role: "nope" as never }), NOW)).toThrow(/Unknown role/);
  });

  it("works for every role", () => {
    for (const role of ["soc", "vapt", "dfir", "cloud", "grc", "malware", "appsec", "cti"] as const) {
      const result = buildPlanExport(input({ role }), NOW);
      expect(result.role.id).toBe(role);
      expect(result.plan.totalWeeks).toBeGreaterThan(0);
    }
  });
});

describe("file name", () => {
  it("is built from the role and the date", () => {
    expect(getExportFileName(buildPlanExport(input(), NOW))).toBe("cyberpath-plan-soc-2026-12-06");
    expect(getExportFileName(buildPlanExport(input({ role: "cti" }), NOW))).toBe(
      "cyberpath-plan-cti-2026-12-06",
    );
  });
});