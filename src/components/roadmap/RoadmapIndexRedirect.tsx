"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUserState } from "@/hooks/useUserState";
import { ROUTES, roadmapPath } from "@/lib/routes";
import { buttonClasses } from "@/components/ui/buttonStyles";

/**
 * "My roadmap" with no role in the address: opens the chosen role's roadmap,
 * or helps the learner choose a path first.
 */
export function RoadmapIndexRedirect() {
  const router = useRouter();
  const { state, meta } = useUserState();
  const ready = meta.hydration === "ready";
  const role = state.selectedRole;

  useEffect(() => {
    if (ready && role) router.replace(roadmapPath(role));
  }, [ready, role, router]);

  if (!ready || role) {
    return (
      <p aria-busy="true" className="text-muted">
        Opening your roadmap...
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-muted">
        You have not chosen a path yet. Take the short quiz for suggestions, or look at every career and
        pick one yourself.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href={ROUTES.discover} className={buttonClasses("primary")}>
          Find my career path
        </Link>
        <Link href={ROUTES.explore} className={buttonClasses("secondary")}>
          Explore all careers
        </Link>
      </div>
    </div>
  );
}