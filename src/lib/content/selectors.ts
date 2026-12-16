import {
  isCareerSlug,
  type CareerSlug,
  type Certification,
  type NodeId,
  type Resource,
  type RoadmapNode,
  type Role,
} from "@/app/types/content";
import type { BudgetPreference } from "@/app/types/quiz";
import { certifications } from "@/data/certifications";
import { allNodes } from "@/data/roadmaps";
import { resources } from "@/data/resources";
import { roles } from "@/data/roles";
import type { ContentBundle } from "./validate";

/* ---------- Types ---------- */

/**
 * completed: marked done by the learner.
 * next: the recommended task to do now.
 * available: prerequisites are done, but it is not the recommended next task.
 * locked: at least one prerequisite is not done yet.
 */
export type NodeStatus = "completed" | "next" | "available" | "locked";

export interface RoleProgress {
  totalCount: number;
  completedCount: number;
  totalHours: number;
  completedHours: number;
  remainingHours: number;
  /** Hours-weighted, 0 to 100. Only 100 when everything is complete. */
  percent: number;
  isComplete: boolean;
}

/* ---------- Helpers ---------- */

/**
 * Stable ordering so that prerequisites always come first.
 * Keeps the original order where possible. Validation rejects cycles, but if
 * one slips through, the remaining nodes are still returned instead of looping.
 */
function orderByPrerequisites(nodes: readonly RoadmapNode[]): RoadmapNode[] {
  const inSet = new Set<NodeId>(nodes.map((node) => node.id));
  const placed = new Set<NodeId>();
  const remaining = [...nodes];
  const ordered: RoadmapNode[] = [];

  while (remaining.length > 0) {
    const index = remaining.findIndex((node) =>
      node.prerequisites.every((id) => !inSet.has(id) || placed.has(id)),
    );
    const [next] = remaining.splice(index === -1 ? 0 : index, 1);
    ordered.push(next);
    placed.add(next.id);
  }

  return ordered;
}

/* ---------- Selector factory ---------- */

/** Builds selectors over any content bundle, so tests can use small fake content. */
export function createContentSelectors(content: ContentBundle) {
  const roleById = new Map<string, Role>(content.roles.map((role) => [role.id, role]));
  const nodeById = new Map<NodeId, RoadmapNode>(content.nodes.map((node) => [node.id, node]));
  const resourceById = new Map<string, Resource>(
    content.resources.map((resource) => [resource.id, resource]),
  );
  const certificationById = new Map<string, Certification>(
    content.certifications.map((certification) => [certification.id, certification]),
  );
  const roleNodesCache = new Map<CareerSlug, readonly RoadmapNode[]>();

  /** Accepts any string (for example a route param) and returns undefined if it is not a role. */
  function getRole(id: string): Role | undefined {
    return isCareerSlug(id) ? roleById.get(id) : undefined;
  }

  function getAllRoles(): readonly Role[] {
    return content.roles;
  }

  function getNode(id: NodeId): RoadmapNode | undefined {
    return nodeById.get(id);
  }

  /** The shared foundation, in learning order. */
  function getFoundationNodes(): readonly RoadmapNode[] {
    return orderByPrerequisites(content.nodes.filter((node) => node.roleId === "shared"));
  }

  /** A role's own stages, in the order the role lists them. */
  function getSpecialisationNodes(roleId: CareerSlug): readonly RoadmapNode[] {
    const role = roleById.get(roleId);
    if (!role) return [];
    return role.stageIds
      .map((id) => nodeById.get(id))
      .filter((node): node is RoadmapNode => node !== undefined);
  }

  /** The full roadmap for a role: shared foundation first, then the role's stages. */
  function getRoleNodes(roleId: CareerSlug): readonly RoadmapNode[] {
    const cached = roleNodesCache.get(roleId);
    if (cached) return cached;
    if (!roleById.has(roleId)) return [];

    const ordered = orderByPrerequisites([
      ...getFoundationNodes(),
      ...getSpecialisationNodes(roleId),
    ]);
    roleNodesCache.set(roleId, ordered);
    return ordered;
  }

  /** Counts only nodes that belong to this roadmap; unknown or other-role IDs are ignored. */
  function getProgress(roleId: CareerSlug, completedIds: readonly NodeId[]): RoleProgress {
    const nodes = getRoleNodes(roleId);
    const done = new Set<NodeId>(completedIds);

    let completedCount = 0;
    let totalHours = 0;
    let completedHours = 0;

    for (const node of nodes) {
      totalHours += node.estimatedHours;
      if (done.has(node.id)) {
        completedCount += 1;
        completedHours += node.estimatedHours;
      }
    }

    const totalCount = nodes.length;
    const isComplete = totalCount > 0 && completedCount === totalCount;
    const rawPercent = totalHours === 0 ? 0 : Math.round((completedHours / totalHours) * 100);

    return {
      totalCount,
      completedCount,
      totalHours,
      completedHours,
      remainingHours: totalHours - completedHours,
      percent: isComplete ? 100 : Math.min(rawPercent, 99),
      isComplete,
    };
  }

  /** The next recommended task, or null when the roadmap is complete. */
  function getNextNode(roleId: CareerSlug, completedIds: readonly NodeId[]): RoadmapNode | null {
    const done = new Set<NodeId>(completedIds);
    const remaining = getRoleNodes(roleId).filter((node) => !done.has(node.id));
    if (remaining.length === 0) return null;
    return (
      remaining.find((node) => node.prerequisites.every((id) => done.has(id))) ?? remaining[0]
    );
  }

  /** Nodes not yet completed, in learning order. */
  function getRemainingNodes(
    roleId: CareerSlug,
    completedIds: readonly NodeId[],
  ): readonly RoadmapNode[] {
    const done = new Set<NodeId>(completedIds);
    return getRoleNodes(roleId).filter((node) => !done.has(node.id));
  }

  /** Status of every node in a role's roadmap, keyed by node ID. */
  function getNodeStatuses(
    roleId: CareerSlug,
    completedIds: readonly NodeId[],
  ): Record<NodeId, NodeStatus> {
    const done = new Set<NodeId>(completedIds);
    const nextId = getNextNode(roleId, completedIds)?.id;
    const statuses: Record<NodeId, NodeStatus> = {};

    for (const node of getRoleNodes(roleId)) {
      const prerequisitesDone = node.prerequisites.every((id) => done.has(id));
      if (done.has(node.id)) statuses[node.id] = "completed";
      else if (!prerequisitesDone) statuses[node.id] = "locked";
      else if (node.id === nextId) statuses[node.id] = "next";
      else statuses[node.id] = "available";
    }

    return statuses;
  }

  /**
   * Resolves a node's resources in order, skipping unknown IDs.
   * "free-only" hides paid resources; "mixed" resources are kept because they have a free part.
   */
  function getNodeResources(
    node: RoadmapNode,
    budget: BudgetPreference | null = null,
  ): Resource[] {
    return node.resources
      .map((id) => resourceById.get(id))
      .filter((resource): resource is Resource => resource !== undefined)
      .filter((resource) => !(budget === "free-only" && resource.costType === "paid"));
  }

  function getRoleCertifications(roleId: CareerSlug): Certification[] {
    const role = roleById.get(roleId);
    if (!role) return [];
    return role.certifications
      .map((id) => certificationById.get(id))
      .filter((certification): certification is Certification => certification !== undefined);
  }

  return {
    getRole,
    getAllRoles,
    getNode,
    getFoundationNodes,
    getSpecialisationNodes,
    getRoleNodes,
    getProgress,
    getNextNode,
    getRemainingNodes,
    getNodeStatuses,
    getNodeResources,
    getRoleCertifications,
  };
}

export type ContentSelectors = ReturnType<typeof createContentSelectors>;

/* ---------- Selectors over the real content ---------- */

const selectors = createContentSelectors({
  roles,
  nodes: allNodes,
  resources,
  certifications,
});

export const {
  getRole,
  getAllRoles,
  getNode,
  getFoundationNodes,
  getSpecialisationNodes,
  getRoleNodes,
  getProgress,
  getNextNode,
  getRemainingNodes,
  getNodeStatuses,
  getNodeResources,
  getRoleCertifications,
} = selectors;