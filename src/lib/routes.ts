import type { CareerSlug } from "@/app/types/content";

/** Every page of the feature, in one place. */
export const ROUTES = {
  home: "/cyberpath",
  discover: "/cyberpath/discover",
  explore: "/cyberpath/explore",
  roadmapIndex: "/cyberpath/roadmap",
  plan: "/cyberpath/plan",
} as const;

/** Learning resources are listed on the plan page. */
export const RESOURCES_PATH = `${ROUTES.plan}#resources`;

/**
 * A role's roadmap, optionally jumping to one topic.
 * Only a plain #name hash is used, because other hash formats are not supported.
 */
export function roadmapPath(role: CareerSlug, nodeId?: string): string {
  const base = `${ROUTES.roadmapIndex}/${role}`;
  return nodeId ? `${base}#${nodeId}` : base;
}