import type { RankedRoleScore, RoleScore, RoleScores } from "@/app/types/quiz";

/** Number of roles shown as top recommendations. */
export const TOP_MATCH_COUNT = 3;

/**
 * Sort order: higher total score, then more matching interests,
 * then alphabetical by role ID so results are stable and repeatable.
 */
export function compareRoleScores(a: RoleScore, b: RoleScore): number {
  if (a.total !== b.total) return b.total - a.total;
  if (a.interestMatchCount !== b.interestMatchCount) {
    return b.interestMatchCount - a.interestMatchCount;
  }
  if (a.roleId < b.roleId) return -1;
  if (a.roleId > b.roleId) return 1;
  return 0;
}

/** All roles, sorted, with a 1-based rank (position after sorting). */
export function rankRoleScores(scores: RoleScores): RankedRoleScore[] {
  return Object.values(scores)
    .slice()
    .sort(compareRoleScores)
    .map((score, index) => ({ ...score, rank: index + 1 }));
}

/**
 * Top matches only: roles with zero points are never presented as recommendations,
 * so fewer than TOP_MATCH_COUNT may be returned.
 */
export function getTopMatches(
  ranked: readonly RankedRoleScore[],
  count: number = TOP_MATCH_COUNT,
): RankedRoleScore[] {
  return ranked.filter((score) => score.total > 0).slice(0, count);
}