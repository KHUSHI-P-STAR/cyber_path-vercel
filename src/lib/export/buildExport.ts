import type { Resource } from "@/app/types/content";
import type { PlanExport, PlanInput } from "@/app/types/plan";
import { getReadiness, READINESS_NOTE } from "@/data/readiness";
import {
  getNode,
  getNodeResources,
  getProgress,
  getRole,
  getRoleCertifications,
} from "@/lib/content/selectors";
import { buildFirstSevenDays } from "@/lib/schedule/firstSevenDays";
import { generatePlan, PLANNING_GUIDANCE_NOTE } from "@/lib/schedule/generatePlan";

/** Bump when the shape of PlanExport changes. */
export const EXPORT_VERSION = 1;

/**
 * Builds everything the print or PDF view needs, as plain data.
 *
 * The export holds no personal data: no name, no email and no quiz answers.
 * It is a snapshot, so changing it never changes the underlying content.
 */
export function buildPlanExport(input: PlanInput, now: Date = new Date()): PlanExport {
  const role = getRole(input.role);
  if (!role) {
    throw new Error(`Unknown role "${String(input.role)}".`);
  }

  const plan = generatePlan(input);
  const firstSevenDays = buildFirstSevenDays(plan);
  const progress = getProgress(input.role, input.completedNodeIds);

  /* Resources for every node still to do, without repeats, in learning order. */
  const resourcesById = new Map<string, Resource>();
  for (const entry of plan.nodeTimeline) {
    const node = getNode(entry.nodeId);
    if (!node) continue;
    for (const resource of getNodeResources(node, input.budgetPreference)) {
      resourcesById.set(resource.id, resource);
    }
  }

  return {
    exportVersion: EXPORT_VERSION,
    generatedAt: now.toISOString(),
    role: { id: role.id, title: role.title, summary: role.summary },
    settings: {
      weeklyHours: input.weeklyHours,
      budgetPreference: input.budgetPreference,
    },
    progress: {
      completedNodeCount: progress.completedCount,
      totalNodeCount: progress.totalCount,
      remainingHours: progress.remainingHours,
    },
    plan,
    firstSevenDays,
    resources: structuredClone([...resourcesById.values()]),
    certifications: structuredClone(getRoleCertifications(input.role)),
    portfolio: structuredClone(role.portfolio),
    readiness: structuredClone(getReadiness(input.role)),
    disclaimer: `${PLANNING_GUIDANCE_NOTE} ${READINESS_NOTE}`,
  };
}

/** A safe file or document name, without an extension, such as "cyberpath-plan-soc-2026-12-06". */
export function getExportFileName(planExport: PlanExport): string {
  const day = planExport.generatedAt.slice(0, 10);
  return `cyberpath-plan-${planExport.role.id}-${day}`;
}