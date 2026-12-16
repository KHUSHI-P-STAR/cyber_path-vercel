"use client";

import Link from "next/link";
import type { CareerSlug } from "@/app/types/content";
import { useUserState } from "@/hooks/useUserState";
import { CODING_LEVEL_LABEL, COST_LABEL } from "@/lib/content/labels";
import {
  getNodeResources,
  getNodeStatuses,
  getProgress,
  getRole,
  getRoleNodes,
  type NodeStatus,
} from "@/lib/content/selectors";
import { ROUTES } from "@/lib/routes";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { ProgressBar } from "@/components/ui/ProgressBar";

const STATUS_TEXT: Record<NodeStatus, string> = {
  completed: "Completed",
  next: "Recommended next",
  available: "Ready when you are",
  locked: "Easier after the earlier topics",
};

/** The full roadmap for one role: the shared foundation, then the role's own stages. */
export function RoadmapView({ roleId }: { roleId: CareerSlug }) {
  const { state, meta, dispatch } = useUserState();
  const role = getRole(roleId);
  if (!role) return null;

  // Before saved state is read, progress is unknown. Show the static content and keep
  // same-sized placeholders where the progress controls will go.
  const ready = meta.hydration === "ready";
  const nodes = getRoleNodes(roleId);
  const statuses = getNodeStatuses(roleId, state.completedNodeIds);
  const progress = getProgress(roleId, state.completedNodeIds);
  const totalHours = getProgress(roleId, []).totalHours;
  const isMine = state.selectedRole === roleId;

  return (
    <div className="space-y-8">
      <header>
        <p>
          <Link href={ROUTES.explore} className="text-sm font-semibold text-accent-text underline">
            Back to all careers
          </Link>
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{role.title} roadmap</h1>
        <p className="mt-2 max-w-2xl text-muted">{role.summary}</p>
        <p className="mt-3 text-sm text-muted">
          {CODING_LEVEL_LABEL[role.codingLevel]}. About {totalHours} hours in all, including the shared
          foundation. Hours are planning estimates, not guarantees.
        </p>

        <div className="mt-4">
          {ready ? (
            isMine ? (
              <p className="font-semibold">This is your chosen path.</p>
            ) : (
              <button
                type="button"
                onClick={() => dispatch({ type: "select-role", role: roleId })}
                className={buttonClasses("primary")}
              >
                Make this my path
              </button>
            )
          ) : (
            <div aria-hidden="true" className="h-11 w-48 animate-pulse rounded-lg bg-line motion-reduce:animate-none" />
          )}
        </div>

        <div className="mt-4 max-w-md">
          {ready ? (
            <div className="space-y-2">
              <ProgressBar value={progress.percent} label={`${role.title} roadmap progress`} />
              <p className="text-sm text-muted">
                {progress.percent}% complete
                {progress.isComplete ? "" : `, about ${progress.remainingHours} hours left`}
              </p>
            </div>
          ) : (
            <div aria-hidden="true" className="h-14 animate-pulse rounded-lg bg-line motion-reduce:animate-none" />
          )}
        </div>
      </header>

      <ol className="space-y-4">
        {nodes.map((node, index) => {
          const status = statuses[node.id];
          const completed = status === "completed";
          const resources = getNodeResources(node, ready ? state.budgetPreference : null);

          return (
            <li
              key={node.id}
              id={node.id}
              className="scroll-mt-24 rounded-xl border border-line bg-surface p-5"
            >
              <h2 className="text-xl font-semibold">
                {index + 1}. {node.title}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {node.roleId === "shared" ? "Shared foundation" : role.title}. About {node.estimatedHours}{" "}
                hours.
              </p>

              <div className="mt-3">
                {ready ? (
                  <div>
                    <label className="flex min-h-11 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={completed}
                        onChange={(event) =>
                          dispatch({
                            type: "set-node-completed",
                            nodeId: node.id,
                            completed: event.target.checked,
                          })
                        }
                        className="size-5 accent-accent"
                      />
                      <span>{`Mark ${node.title} as complete`}</span>
                    </label>
                    <p className="text-sm text-muted">{STATUS_TEXT[status]}</p>
                  </div>
                ) : (
                  <div
                    aria-hidden="true"
                    data-testid="node-controls-placeholder"
                    className="h-[4.5rem] animate-pulse rounded-lg bg-line motion-reduce:animate-none"
                  />
                )}
              </div>

              <p className="mt-3 text-muted">{node.description}</p>

              <h3 className="mt-4 text-sm font-semibold">What you will be able to do</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
                {node.outcomes.map((outcome) => (
                  <li key={outcome}>{outcome}</li>
                ))}
              </ul>

              <h3 className="mt-4 text-sm font-semibold">Practice</h3>
              <p className="mt-1 text-sm text-muted">{node.practice}</p>

              <h3 className="mt-4 text-sm font-semibold">How you will know you are done</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
                {node.completionCriteria.map((criterion) => (
                  <li key={criterion}>{criterion}</li>
                ))}
              </ul>

              {resources.length > 0 ? (
                <>
                  <h3 className="mt-4 text-sm font-semibold">Where to learn</h3>
                  <ul className="mt-1 space-y-1 text-sm">
                    {resources.map((resource) => (
                      <li key={resource.id}>
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-accent-text underline"
                        >
                          {resource.title}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                        <span className="text-muted">
                          {" "}
                          · {resource.provider} · {COST_LABEL[resource.costType]}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}