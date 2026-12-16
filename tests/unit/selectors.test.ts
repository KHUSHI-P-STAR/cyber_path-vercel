import { describe, expect, it } from "vitest";
import type {
  Certification,
  NodeId,
  Resource,
  RoadmapNode,
  Role,
} from "@/app/types/content";
import {
  createContentSelectors,
  getAllRoles,
  getNextNode,
  getNodeResources,
  getNodeStatuses,
  getProgress,
  getRemainingNodes,
  getRole,
  getRoleCertifications,
  getRoleNodes,
} from "@/lib/content/selectors";

const FOUNDATION_IDS = ["found-f1", "found-f2", "found-f3", "found-f4", "found-f5", "found-f6"];

function ids(nodes: readonly RoadmapNode[]): NodeId[] {
  return nodes.map((node) => node.id);
}

describe("roles", () => {
  it("finds a role by slug", () => {
    expect(getRole("soc")?.id).toBe("soc");
    expect(getRole("cti")?.title).toContain("threat intelligence");
  });

  it("returns undefined for anything that is not a role slug", () => {
    expect(getRole("nope")).toBeUndefined();
    expect(getRole("")).toBeUndefined();
    expect(getRole("SOC")).toBeUndefined();
  });

  it("lists all eight roles", () => {
    expect(getAllRoles()).toHaveLength(8);
  });

  it("resolves a role's certifications", () => {
    const names = getRoleCertifications("soc").map((cert) => cert.id);
    expect(names).toEqual(["comptia-security-plus", "btl1", "microsoft-sc-200"]);
  });
});

describe("role roadmap", () => {
  it("puts the shared foundation first, then the role's stages", () => {
    expect(ids(getRoleNodes("soc"))).toEqual([
      ...FOUNDATION_IDS,
      "soc-b1",
      "soc-b2",
      "soc-b3",
      "soc-b4",
    ]);
  });

  it("gives every role the same foundation and four stages of its own", () => {
    for (const role of getAllRoles()) {
      const nodes = getRoleNodes(role.id);
      expect(ids(nodes.slice(0, 6))).toEqual(FOUNDATION_IDS);
      expect(ids(nodes.slice(6))).toEqual(role.stageIds);
    }
  });
});

describe("progress", () => {
  it("starts at zero", () => {
    const progress = getProgress("soc", []);
    expect(progress.completedCount).toBe(0);
    expect(progress.totalCount).toBe(10);
    expect(progress.completedHours).toBe(0);
    expect(progress.percent).toBe(0);
    expect(progress.isComplete).toBe(false);
  });

  it("weights progress by hours", () => {
    // foundation 66h + SOC 54h = 120h; found-f1 is 8h
    const progress = getProgress("soc", ["found-f1"]);
    expect(progress.totalHours).toBe(120);
    expect(progress.completedHours).toBe(8);
    expect(progress.remainingHours).toBe(112);
    expect(progress.percent).toBe(7);
  });

  it("ignores unknown IDs and nodes that belong to other roles", () => {
    const progress = getProgress("soc", ["vapt-a1", "does-not-exist"]);
    expect(progress.completedCount).toBe(0);
    expect(progress.percent).toBe(0);
  });

  it("shares foundation progress across roles", () => {
    expect(getProgress("vapt", FOUNDATION_IDS).completedCount).toBe(6);
    expect(getProgress("cloud", FOUNDATION_IDS).completedCount).toBe(6);
  });

  it("reports 100 only when everything is complete", () => {
    const all = ids(getRoleNodes("soc"));
    const almost = all.slice(0, -1);
    expect(getProgress("soc", almost).percent).toBeLessThan(100);
    expect(getProgress("soc", all)).toMatchObject({
      percent: 100,
      remainingHours: 0,
      isComplete: true,
    });
  });
});

describe("next task", () => {
  it("starts with the first foundation stage", () => {
    expect(getNextNode("soc", [])?.id).toBe("found-f1");
  });

  it("moves along the foundation", () => {
    expect(getNextNode("soc", ["found-f1", "found-f2", "found-f3"])?.id).toBe("found-f4");
  });

  it("moves to the role's first stage once the foundation is done", () => {
    expect(getNextNode("soc", FOUNDATION_IDS)?.id).toBe("soc-b1");
    expect(getNextNode("vapt", FOUNDATION_IDS)?.id).toBe("vapt-a1");
  });

  it("returns null when the roadmap is complete", () => {
    expect(getNextNode("soc", ids(getRoleNodes("soc")))).toBeNull();
  });

  it("lists remaining nodes in learning order", () => {
    const remaining = getRemainingNodes("soc", FOUNDATION_IDS);
    expect(ids(remaining)).toEqual(["soc-b1", "soc-b2", "soc-b3", "soc-b4"]);
  });
});

describe("node statuses", () => {
  it("marks the first node as next and the rest as locked at the start", () => {
    const statuses = getNodeStatuses("soc", []);
    expect(statuses["found-f1"]).toBe("next");
    expect(statuses["found-f2"]).toBe("locked");
    expect(statuses["soc-b1"]).toBe("locked");
  });

  it("marks completed, next and locked nodes after some progress", () => {
    const statuses = getNodeStatuses("soc", ["found-f1"]);
    expect(statuses["found-f1"]).toBe("completed");
    expect(statuses["found-f2"]).toBe("next");
    expect(statuses["found-f3"]).toBe("locked");
  });

  it("marks every node completed at the end", () => {
    const statuses = getNodeStatuses("soc", ids(getRoleNodes("soc")));
    expect(Object.values(statuses).every((status) => status === "completed")).toBe(true);
  });
});

describe("resources on real content", () => {
  it("resolves a node's resources in order", () => {
    const node = getRoleNodes("soc").find((item) => item.id === "soc-b2");
    const found = node ? getNodeResources(node).map((resource) => resource.id) : [];
    expect(found).toEqual(["wazuh-docs"]);
  });
});

/* ---------- Small fake content for edge cases ---------- */

function fakeNode(id: string, roleId: RoadmapNode["roleId"], prerequisites: string[]): RoadmapNode {
  return {
    id,
    roleId,
    title: id,
    description: id,
    prerequisites,
    difficulty: "beginner",
    estimatedHours: 1,
    outcomes: ["o"],
    resources: [],
    practice: "p",
    completionCriteria: ["c"],
  };
}

function fakeResource(id: string, costType: Resource["costType"]): Resource {
  return {
    id,
    title: id,
    provider: "p",
    url: "https://example.com/",
    costType,
    level: "beginner",
    lastReviewed: "2026-12-04",
  };
}

const fakeRole: Role = {
  id: "soc",
  title: "Fake",
  summary: "s",
  dailyTasks: ["t"],
  codingLevel: "low",
  entryRoles: ["e"],
  stageIds: ["t1"],
  certifications: ["missing-cert"],
  portfolio: { title: "p", description: "d", checklist: ["c"] },
  tags: [],
};

describe("with small fake content", () => {
  const withResources = fakeNode("t1", "soc", ["s2"]);
  withResources.resources = ["r-free", "r-mixed", "r-paid", "r-unknown"];

  const fake = createContentSelectors({
    roles: [fakeRole],
    // Deliberately out of order: s2 depends on s1 but is listed first.
    nodes: [fakeNode("s2", "shared", ["s1"]), fakeNode("s1", "shared", []), withResources],
    resources: [
      fakeResource("r-free", "free"),
      fakeResource("r-mixed", "mixed"),
      fakeResource("r-paid", "paid"),
    ],
    certifications: [] as Certification[],
  });

  it("orders nodes so prerequisites come first", () => {
    expect(ids(fake.getRoleNodes("soc"))).toEqual(["s1", "s2", "t1"]);
  });

  it("returns an empty roadmap for a role that is not defined", () => {
    expect(fake.getRoleNodes("vapt")).toEqual([]);
    expect(fake.getNextNode("vapt", [])).toBeNull();
  });

  it("hides only paid resources when the budget is free-only", () => {
    const node = fake.getNode("t1");
    if (!node) throw new Error("fake node missing");
    expect(fake.getNodeResources(node).map((r) => r.id)).toEqual([
      "r-free",
      "r-mixed",
      "r-paid",
    ]);
    expect(fake.getNodeResources(node, "free-only").map((r) => r.id)).toEqual([
      "r-free",
      "r-mixed",
    ]);
    expect(fake.getNodeResources(node, "open-to-paid")).toHaveLength(3);
  });

  it("skips certification IDs that do not exist", () => {
    expect(fake.getRoleCertifications("soc")).toEqual([]);
  });
});