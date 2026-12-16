import {
  CAREER_SLUGS,
  isCareerSlug,
  type Certification,
  type CertificationId,
  type NodeId,
  type ResourceId,
  type Resource,
  type Role,
  type RoadmapNode,
} from "@/app/types/content";

/* ---------- Types ---------- */

export interface ContentBundle {
  roles: readonly Role[];
  nodes: readonly RoadmapNode[];
  resources: readonly Resource[];
  certifications: readonly Certification[];
}

export type ValidationSeverity = "error" | "warning";

export type ValidationCode =
  | "role-invalid-id"
  | "role-duplicate"
  | "role-missing"
  | "role-empty-field"
  | "role-stage-missing"
  | "role-stage-duplicate"
  | "role-stage-wrong-scope"
  | "role-certification-missing"
  | "node-duplicate-id"
  | "node-invalid-scope"
  | "node-invalid-hours"
  | "node-empty-field"
  | "node-prerequisite-missing"
  | "node-prerequisite-self"
  | "node-prerequisite-duplicate"
  | "node-prerequisite-scope"
  | "node-resource-missing"
  | "node-cycle"
  | "node-orphan"
  | "resource-duplicate-id"
  | "resource-empty-field"
  | "resource-invalid-url"
  | "resource-invalid-date"
  | "certification-duplicate-id"
  | "certification-empty-field"
  | "certification-invalid-url"
  | "certification-invalid-date";

export interface ValidationIssue {
  severity: ValidationSeverity;
  code: ValidationCode;
  /** e.g. "node:vapt-a1", "role:soc". */
  subject: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

/* ---------- Helpers ---------- */

function isBlank(value: unknown): boolean {
  return typeof value !== "string" || value.trim().length === 0;
}

function isHttpsUrl(value: unknown): boolean {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function isISODate(value: unknown): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function indexById<T extends { id: string }>(
  items: readonly T[],
  onDuplicate: (id: string) => void,
): Map<string, T> {
  const map = new Map<string, T>();
  for (const item of items) {
    if (map.has(item.id)) {
      onDuplicate(item.id);
    } else {
      map.set(item.id, item);
    }
  }
  return map;
}

/* ---------- Validation ---------- */

export function validateContent(content: ContentBundle): ValidationResult {
  const issues: ValidationIssue[] = [];

  const add = (
    severity: ValidationSeverity,
    code: ValidationCode,
    subject: string,
    message: string,
  ): void => {
    issues.push({ severity, code, subject, message });
  };

  /* Resources */
  const resourceById = indexById<Resource>(content.resources, (id) =>
    add("error", "resource-duplicate-id", `resource:${id}`, `Duplicate resource ID "${id}".`),
  );

  for (const resource of content.resources) {
    const subject = `resource:${resource.id}`;
    if (isBlank(resource.id) || isBlank(resource.title) || isBlank(resource.provider)) {
      add("error", "resource-empty-field", subject, "Resource needs a non-empty id, title and provider.");
    }
    if (!isHttpsUrl(resource.url)) {
      add("error", "resource-invalid-url", subject, `Resource URL must be a valid https:// URL (got "${String(resource.url)}").`);
    }
    if (!isISODate(resource.lastReviewed)) {
      add("error", "resource-invalid-date", subject, `lastReviewed must be an ISO date like 2026-12-04 (got "${String(resource.lastReviewed)}").`);
    }
  }

  /* Certifications */
  const certificationById = indexById<Certification>(content.certifications, (id) =>
    add("error", "certification-duplicate-id", `certification:${id}`, `Duplicate certification ID "${id}".`),
  );

  for (const cert of content.certifications) {
    const subject = `certification:${cert.id}`;
    if (isBlank(cert.id) || isBlank(cert.name) || isBlank(cert.issuer)) {
      add("error", "certification-empty-field", subject, "Certification needs a non-empty id, name and issuer.");
    }
    if (!isHttpsUrl(cert.officialUrl)) {
      add("error", "certification-invalid-url", subject, `officialUrl must be a valid https:// URL (got "${String(cert.officialUrl)}").`);
    }
    if (!isISODate(cert.lastReviewed)) {
      add("error", "certification-invalid-date", subject, `lastReviewed must be an ISO date like 2026-12-04 (got "${String(cert.lastReviewed)}").`);
    }
  }

  /* Nodes */
  const nodeById = indexById<RoadmapNode>(content.nodes, (id) =>
    add("error", "node-duplicate-id", `node:${id}`, `Duplicate node ID "${id}". IDs must be unique across all roadmaps.`),
  );

  for (const node of content.nodes) {
    const subject = `node:${node.id}`;

    if (
      isBlank(node.id) ||
      isBlank(node.title) ||
      isBlank(node.description) ||
      isBlank(node.practice) ||
      node.outcomes.length === 0 ||
      node.completionCriteria.length === 0
    ) {
      add("error", "node-empty-field", subject, "Node needs id, title, description, practice, at least one outcome and one completion criterion.");
    }

    if (node.roleId !== "shared" && !isCareerSlug(node.roleId)) {
      add("error", "node-invalid-scope", subject, `roleId must be "shared" or a valid career slug (got "${String(node.roleId)}").`);
    }

    if (!Number.isFinite(node.estimatedHours) || node.estimatedHours <= 0) {
      add("error", "node-invalid-hours", subject, `estimatedHours must be a positive number (got ${String(node.estimatedHours)}).`);
    }

    const seenPrerequisites = new Set<NodeId>();
    for (const prerequisiteId of node.prerequisites) {
      if (prerequisiteId === node.id) {
        add("error", "node-prerequisite-self", subject, "Node lists itself as a prerequisite.");
        continue;
      }
      if (seenPrerequisites.has(prerequisiteId)) {
        add("warning", "node-prerequisite-duplicate", subject, `Prerequisite "${prerequisiteId}" is listed more than once.`);
        continue;
      }
      seenPrerequisites.add(prerequisiteId);

      const prerequisite = nodeById.get(prerequisiteId);
      if (!prerequisite) {
        add("error", "node-prerequisite-missing", subject, `Prerequisite "${prerequisiteId}" does not exist.`);
        continue;
      }

      const sameScope = prerequisite.roleId === node.roleId;
      const prerequisiteIsShared = prerequisite.roleId === "shared";
      if (node.roleId === "shared" ? !prerequisiteIsShared : !(sameScope || prerequisiteIsShared)) {
        add(
          "error",
          "node-prerequisite-scope",
          subject,
          `Prerequisite "${prerequisiteId}" belongs to "${String(prerequisite.roleId)}", which "${String(node.roleId)}" cannot depend on.`,
        );
      }
    }

    for (const resourceId of node.resources as readonly ResourceId[]) {
      if (!resourceById.has(resourceId)) {
        add("error", "node-resource-missing", subject, `Resource "${resourceId}" does not exist.`);
      }
    }
  }

  /* Cycles */
  const visitState = new Map<NodeId, 1 | 2>();
  const stack: NodeId[] = [];

  const visit = (id: NodeId): void => {
    visitState.set(id, 1);
    stack.push(id);

    for (const prerequisiteId of nodeById.get(id)?.prerequisites ?? []) {
      if (!nodeById.has(prerequisiteId) || prerequisiteId === id) continue;
      const state = visitState.get(prerequisiteId);
      if (state === 1) {
        const cycle = [...stack.slice(stack.indexOf(prerequisiteId)), prerequisiteId];
        add("error", "node-cycle", `node:${id}`, `Prerequisite cycle: ${cycle.join(" -> ")}.`);
      } else if (state === undefined) {
        visit(prerequisiteId);
      }
    }

    stack.pop();
    visitState.set(id, 2);
  };

  for (const id of nodeById.keys()) {
    if (!visitState.has(id)) visit(id);
  }

  /* Roles */
  const roleById = new Map<string, Role>();
  const referencedNodeIds = new Set<NodeId>();

  for (const role of content.roles) {
    const subject = `role:${String(role.id)}`;

    if (!isCareerSlug(role.id)) {
      add("error", "role-invalid-id", subject, `Role ID must be one of: ${CAREER_SLUGS.join(", ")}.`);
      continue;
    }
    if (roleById.has(role.id)) {
      add("error", "role-duplicate", subject, `Role "${role.id}" is defined more than once.`);
      continue;
    }
    roleById.set(role.id, role);

    if (
      isBlank(role.title) ||
      isBlank(role.summary) ||
      role.dailyTasks.length === 0 ||
      role.entryRoles.length === 0 ||
      isBlank(role.portfolio?.title) ||
      isBlank(role.portfolio?.description) ||
      (role.portfolio?.checklist.length ?? 0) === 0
    ) {
      add("error", "role-empty-field", subject, "Role needs title, summary, daily tasks, entry roles and a portfolio with a checklist.");
    }

    const seenStages = new Set<NodeId>();
    for (const stageId of role.stageIds) {
      if (seenStages.has(stageId)) {
        add("warning", "role-stage-duplicate", subject, `Stage "${stageId}" is listed more than once.`);
        continue;
      }
      seenStages.add(stageId);
      referencedNodeIds.add(stageId);

      const stage = nodeById.get(stageId);
      if (!stage) {
        add("error", "role-stage-missing", subject, `Stage "${stageId}" does not exist.`);
      } else if (stage.roleId !== role.id) {
        add("error", "role-stage-wrong-scope", subject, `Stage "${stageId}" belongs to "${String(stage.roleId)}", not "${role.id}".`);
      }
    }

    for (const certificationId of role.certifications as readonly CertificationId[]) {
      if (!certificationById.has(certificationId)) {
        add("error", "role-certification-missing", subject, `Certification "${certificationId}" does not exist.`);
      }
    }
  }

  for (const slug of CAREER_SLUGS) {
    if (!roleById.has(slug)) {
      add("error", "role-missing", `role:${slug}`, `Role "${slug}" is missing.`);
    }
  }

  /* Orphans: role-specific nodes that no role roadmap includes */
  for (const node of content.nodes) {
    if (node.roleId !== "shared" && !referencedNodeIds.has(node.id)) {
      add("warning", "node-orphan", `node:${node.id}`, "Node is not listed in any role's stageIds.");
    }
  }

  const errors = issues.filter((issue) => issue.severity === "error");
  const warnings = issues.filter((issue) => issue.severity === "warning");

  return { valid: errors.length === 0, errors, warnings };
}

/* ---------- Reporting ---------- */

export function formatIssues(issues: readonly ValidationIssue[]): string {
  return issues
    .map((issue) => `[${issue.severity.toUpperCase()}] ${issue.subject} (${issue.code}): ${issue.message}`)
    .join("\n");
}

/** Throws with a readable report if any error is found. Warnings never throw. */
export function assertValidContent(content: ContentBundle): void {
  const result = validateContent(content);
  if (!result.valid) {
    throw new Error(`Content validation failed with ${result.errors.length} error(s):\n${formatIssues(result.errors)}`);
  }
}