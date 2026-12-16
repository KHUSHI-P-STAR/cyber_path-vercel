"use client";

import Link from "next/link";
import { useUserState } from "@/hooks/useUserState";
import { getNextNode, getProgress, getRole } from "@/lib/content/selectors";
import { ROUTES, roadmapPath } from "@/lib/routes";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { ProgressBar } from "@/components/ui/ProgressBar";

const cardClasses = "flex min-h-64 flex-col rounded-xl border border-line bg-surface p-5";

/**
 * The learner's roadmap entry point on the landing page.
 *
 * While saved state is being read, a placeholder of the same size is shown. That avoids both a
 * flash of the wrong content and a jump in the page layout.
 */
export function RoadmapEntryCard() {
  const { state, meta } = useUserState();

  if (meta.hydration !== "ready") {
    return (
      <div
        aria-busy="true"
        data-testid="roadmap-card-placeholder"
        className={`${cardClasses} animate-pulse motion-reduce:animate-none`}
      >
        <span className="sr-only">Loading your roadmap</span>
      </div>
    );
  }

  const role = state.selectedRole ? getRole(state.selectedRole) : undefined;

  if (!role) {
    return (
      <div className={cardClasses}>
        <h3 className="text-lg font-semibold">Your roadmap</h3>
        <p className="mt-2 text-muted">
          Choose a career path first. Then your step-by-step roadmap, with your progress and the next
          thing to do, will appear here.
        </p>
        <Link href={ROUTES.discover} className={`${buttonClasses("secondary")} mt-auto`}>
          Find my career path
        </Link>
      </div>
    );
  }

  const progress = getProgress(role.id, state.completedNodeIds);
  const next = getNextNode(role.id, state.completedNodeIds);

  return (
    <div className={cardClasses}>
      <h3 className="text-lg font-semibold">Your roadmap: {role.title}</h3>

      <div className="mt-3 space-y-2">
        <ProgressBar value={progress.percent} label={`${role.title} roadmap progress`} />
        <p className="text-sm text-muted">
          {progress.percent}% complete
          {progress.isComplete ? "" : `, about ${progress.remainingHours} hours left`}
        </p>
      </div>

      <p className="mt-3 text-muted">
        {next ? `Next: ${next.title}` : "You have finished every stage."}
      </p>

      <Link
        href={next ? roadmapPath(role.id, next.id) : ROUTES.plan}
        className={`${buttonClasses("primary")} mt-auto`}
      >
        {next ? "Continue learning" : "View my plan"}
      </Link>
    </div>
  );
}