import { describe, expect, it } from "vitest";
import { getContinueTarget, getNavItems, isNavItemActive } from "@/lib/navigation";
import { RESOURCES_PATH, ROUTES, roadmapPath } from "@/lib/routes";

const FOUNDATION = ["found-f1", "found-f2", "found-f3", "found-f4", "found-f5", "found-f6"];

describe("routes", () => {
  it("builds a role's roadmap path, with an optional topic", () => {
    expect(roadmapPath("soc")).toBe("/cyberpath/roadmap/soc");
    expect(roadmapPath("soc", "found-f2")).toBe("/cyberpath/roadmap/soc#found-f2");
  });

  it("uses only plain hash names for topics", () => {
    for (const id of FOUNDATION) {
      expect(roadmapPath("vapt", id).split("#")[1]).toMatch(/^[a-z0-9-]+$/);
    }
  });
});

describe("getNavItems", () => {
  it("lists the five items in order", () => {
    expect(getNavItems(null).map((item) => item.label)).toEqual([
      "Discover",
      "Explore",
      "My roadmap",
      "My plan",
      "Resources",
    ]);
  });

  it("points My roadmap at the chooser until a role is picked", () => {
    const roadmap = getNavItems(null).find((item) => item.key === "roadmap");
    expect(roadmap?.href).toBe(ROUTES.roadmapIndex);
  });

  it("points My roadmap at the chosen role", () => {
    const roadmap = getNavItems("cloud").find((item) => item.key === "roadmap");
    expect(roadmap?.href).toBe("/cyberpath/roadmap/cloud");
  });

  it("sends Resources to the plan page", () => {
    const resources = getNavItems(null).find((item) => item.key === "resources");
    expect(resources?.href).toBe(RESOURCES_PATH);
  });
});

describe("isNavItemActive", () => {
  const items = getNavItems("soc");
  const item = (key: string) => items.find((entry) => entry.key === key)!;

  it("matches the page itself and pages beneath it", () => {
    expect(isNavItemActive(item("explore"), "/cyberpath/explore")).toBe(true);
    expect(isNavItemActive(item("roadmap"), "/cyberpath/roadmap/soc")).toBe(true);
    expect(isNavItemActive(item("roadmap"), "/cyberpath/roadmap")).toBe(true);
  });

  it("does not match other pages or lookalike paths", () => {
    expect(isNavItemActive(item("explore"), "/cyberpath/discover")).toBe(false);
    expect(isNavItemActive(item("explore"), "/cyberpath/explorer")).toBe(false);
    expect(isNavItemActive(item("plan"), "/cyberpath")).toBe(false);
  });

  it("marks nothing as current on the landing page", () => {
    expect(items.some((entry) => isNavItemActive(entry, "/cyberpath"))).toBe(false);
  });

  it("never marks Resources as current, because it shares a page with My plan", () => {
    expect(isNavItemActive(item("resources"), "/cyberpath/plan")).toBe(false);
    expect(isNavItemActive(item("plan"), "/cyberpath/plan")).toBe(true);
  });
});

describe("getContinueTarget", () => {
  it("starts with the quiz when no role is chosen", () => {
    expect(getContinueTarget({ selectedRole: null, completedNodeIds: [] })).toEqual({
      kind: "start",
      label: "Find my career path",
      shortLabel: "Find my path",
      href: "/cyberpath/discover",
      detail: null,
    });
  });

  it("treats a role that does not exist as no role", () => {
    const target = getContinueTarget({ selectedRole: "hacker" as never, completedNodeIds: [] });
    expect(target.kind).toBe("start");
  });

  it("opens the first topic for a new learner", () => {
    expect(getContinueTarget({ selectedRole: "soc", completedNodeIds: [] })).toEqual({
      kind: "learn",
      label: "Continue learning",
      shortLabel: "Continue",
      href: "/cyberpath/roadmap/soc#found-f1",
      detail: "Digital literacy",
    });
  });

  it("moves along as topics are completed", () => {
    expect(getContinueTarget({ selectedRole: "soc", completedNodeIds: ["found-f1"] }).href).toBe(
      "/cyberpath/roadmap/soc#found-f2",
    );
    expect(getContinueTarget({ selectedRole: "soc", completedNodeIds: FOUNDATION }).href).toBe(
      "/cyberpath/roadmap/soc#soc-b1",
    );
  });

  it("points to the plan once everything is done", () => {
    const all = [...FOUNDATION, "soc-b1", "soc-b2", "soc-b3", "soc-b4"];
    expect(getContinueTarget({ selectedRole: "soc", completedNodeIds: all })).toMatchObject({
      kind: "plan",
      label: "View my plan",
      href: "/cyberpath/plan",
    });
  });

  it("works for every role", () => {
    for (const role of ["soc", "vapt", "dfir", "cloud", "grc", "malware", "appsec", "cti"] as const) {
      expect(getContinueTarget({ selectedRole: role, completedNodeIds: [] }).kind).toBe("learn");
    }
  });
});