import type { CareerSlug } from "@/app/types/content";
import type { UserState } from "@/app/types/user-state";
import { getNextNode, getRole } from "@/lib/content/selectors";
import { RESOURCES_PATH, ROUTES, roadmapPath } from "@/lib/routes";

/* ---------- Main navigation ---------- */

export type NavKey = "discover" | "explore" | "roadmap" | "plan" | "resources";

export interface NavItem {
  key: NavKey;
  label: string;
  href: string;
  /** Pages where this item is the current one. null means it is never marked current. */
  activePrefix: string | null;
}

/** The five navigation items. "My roadmap" opens the chosen role, or a chooser if there is none. */
export function getNavItems(role: CareerSlug | null): NavItem[] {
  return [
    { key: "discover", label: "Discover", href: ROUTES.discover, activePrefix: ROUTES.discover },
    { key: "explore", label: "Explore", href: ROUTES.explore, activePrefix: ROUTES.explore },
    {
      key: "roadmap",
      label: "My roadmap",
      href: role ? roadmapPath(role) : ROUTES.roadmapIndex,
      activePrefix: ROUTES.roadmapIndex,
    },
    { key: "plan", label: "My plan", href: ROUTES.plan, activePrefix: ROUTES.plan },
    // Shares a page with "My plan", so it is never marked as the current page.
    { key: "resources", label: "Resources", href: RESOURCES_PATH, activePrefix: null },
  ];
}

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  const prefix = item.activePrefix;
  if (!prefix) return false;
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/* ---------- Continue learning ---------- */

export type ContinueTarget =
  | { kind: "start"; label: string; shortLabel: string; href: string; detail: null }
  | { kind: "learn"; label: string; shortLabel: string; href: string; detail: string }
  | { kind: "plan"; label: string; shortLabel: string; href: string; detail: string };

/**
 * Where the persistent "Continue learning" action should go.
 * No role: the quiz. Topics left: the next recommended topic. Everything done: the plan.
 */
export function getContinueTarget(
  state: Pick<UserState, "selectedRole" | "completedNodeIds">,
): ContinueTarget {
  const role = state.selectedRole ? getRole(state.selectedRole) : undefined;

  if (!role) {
    return {
      kind: "start",
      label: "Find my career path",
      shortLabel: "Find my path",
      href: ROUTES.discover,
      detail: null,
    };
  }

  const next = getNextNode(role.id, state.completedNodeIds);

  if (!next) {
    return {
      kind: "plan",
      label: "View my plan",
      shortLabel: "My plan",
      href: ROUTES.plan,
      detail: "You have finished every stage.",
    };
  }

  return {
    kind: "learn",
    label: "Continue learning",
    shortLabel: "Continue",
    href: roadmapPath(role.id, next.id),
    detail: next.title,
  };
}