import { describe, expect, it } from "vitest";
import { certifications } from "@/data/certifications";
import { allNodes } from "@/data/roadmaps";
import { resources } from "@/data/resources";
import { roles } from "@/data/roles";
import {
  assertValidContent,
  validateContent,
  type ContentBundle,
} from "@/lib/content/validate";

function realContent(): ContentBundle {
  return {
    roles: structuredClone(roles),
    nodes: structuredClone(allNodes),
    resources: structuredClone(resources),
    certifications: structuredClone(certifications),
  };
}

function codes(content: ContentBundle): string[] {
  return validateContent(content).errors.map((issue) => issue.code);
}

describe("real content", () => {
  it("has no errors", () => {
    const result = validateContent(realContent());
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("has no warnings", () => {
    expect(validateContent(realContent()).warnings).toEqual([]);
  });

  it("does not throw when asserted", () => {
    expect(() => assertValidContent(realContent())).not.toThrow();
  });

  it("defines all eight career slugs exactly once", () => {
    const ids = roles.map((role) => role.id).sort();
    expect(ids).toEqual(["appsec", "cloud", "cti", "dfir", "grc", "malware", "soc", "vapt"]);
  });

  it("gives every role four ordered stages that belong to it", () => {
    for (const role of roles) {
      expect(role.stageIds).toHaveLength(4);
      for (const stageId of role.stageIds) {
        const node = allNodes.find((item) => item.id === stageId);
        expect(node?.roleId).toBe(role.id);
      }
    }
  });

  it("starts every role's first stage after the shared foundation", () => {
    for (const role of roles) {
      const first = allNodes.find((item) => item.id === role.stageIds[0]);
      expect(first?.prerequisites).toEqual(["found-f6"]);
    }
  });
});

describe("validator catches mistakes", () => {
  it("detects a duplicate node ID", () => {
    const content = realContent();
    content.nodes = [...content.nodes, structuredClone(content.nodes[0])];
    expect(codes(content)).toContain("node-duplicate-id");
  });

  it("detects a prerequisite that does not exist", () => {
    const content = realContent();
    const nodes = structuredClone(allNodes);
    nodes[1].prerequisites = ["does-not-exist"];
    content.nodes = nodes;
    expect(codes(content)).toContain("node-prerequisite-missing");
  });

  it("detects a prerequisite cycle", () => {
    const content = realContent();
    const nodes = structuredClone(allNodes);
    nodes[0].prerequisites = ["found-f6"];
    content.nodes = nodes;
    expect(codes(content)).toContain("node-cycle");
  });

  it("detects a shared node that depends on a role-specific node", () => {
    const content = realContent();
    const nodes = structuredClone(allNodes);
    nodes[0].prerequisites = ["soc-b1"];
    content.nodes = nodes;
    expect(codes(content)).toContain("node-prerequisite-scope");
  });

  it("detects a node that points to a missing resource", () => {
    const content = realContent();
    const nodes = structuredClone(allNodes);
    nodes[0].resources = ["does-not-exist"];
    content.nodes = nodes;
    expect(codes(content)).toContain("node-resource-missing");
  });

  it("rejects a resource URL that is not https", () => {
    const content = realContent();
    const list = structuredClone(resources);
    list[0].url = "http://example.com/";
    content.resources = list;
    expect(codes(content)).toContain("resource-invalid-url");
  });

  it("rejects a certification with a bad review date", () => {
    const content = realContent();
    const list = structuredClone(certifications);
    list[0].lastReviewed = "04-12-2026";
    content.certifications = list;
    expect(codes(content)).toContain("certification-invalid-date");
  });

  it("detects a role that lists a stage from another role", () => {
    const content = realContent();
    const list = structuredClone(roles);
    list[0].stageIds = ["found-f1"];
    content.roles = list;
    expect(codes(content)).toContain("role-stage-wrong-scope");
  });

  it("makes assertValidContent throw a readable report", () => {
    const content = realContent();
    const nodes = structuredClone(allNodes);
    nodes[0].prerequisites = ["found-f6"];
    content.nodes = nodes;
    expect(() => assertValidContent(content)).toThrow(/Prerequisite cycle/);
  });
});