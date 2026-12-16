"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ResetScope } from "@/app/types/user-state";
import { useUserState } from "@/hooks/useUserState";
import { BUDGET_LABEL } from "@/lib/content/labels";
import { getProgress, getRole } from "@/lib/content/selectors";
import { buildPlanExport, getExportFileName } from "@/lib/export/buildExport";
import { formatHours, formatWeeks } from "@/lib/format";
import { ROUTES, roadmapPath } from "@/lib/routes";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { CertificationOptions } from "./CertificationOptions";
import { ExportControls } from "./ExportControls";
import { FirstSevenDaysSection } from "./FirstSevenDaysSection";
import { PlanSettings } from "./PlanSettings";
import { PortfolioChecklist } from "./PortfolioChecklist";
import { ReadinessSection } from "./ReadinessSection";
import { ResetControls } from "./ResetControls";
import { ResourcesSection } from "./ResourcesSection";
import { WeeklySchedule } from "./WeeklySchedule";

let cachedClientDate: Date | null = null;

function subscribeNoop() {
  return () => {};
}

function getClientDateSnapshot(): Date {
  if (!cachedClientDate) {
    cachedClientDate = new Date();
  }
  return cachedClientDate;
}

const SERVER_DATE_SNAPSHOT = new Date(0);

function getServerDateSnapshot(): Date {
  return SERVER_DATE_SNAPSHOT;
}

/**
 * The learner's personal plan.
 *
 * Everything here depends on saved state, so until it has been read only a same-sized placeholder
 * is shown. That keeps the server page neutral and avoids any flash of the wrong plan.
 */
export function PlanView() {
  const { state, meta, dispatch } = useUserState();
  const generatedAt = useSyncExternalStore(
    subscribeNoop,
    getClientDateSnapshot,
    getServerDateSnapshot,
  );
  const [notice, setNotice] = useState("");
  const noticeRef = useRef<HTMLDivElement>(null);
  const ready = meta.hydration === "ready";

  const planExport = useMemo(
    () =>
      state.selectedRole
        ? buildPlanExport(
            {
              role: state.selectedRole,
              weeklyHours: state.weeklyHours,
              budgetPreference: state.budgetPreference,
              completedNodeIds: state.completedNodeIds,
            },
            generatedAt,
          )
        : null,
    [state.selectedRole, state.weeklyHours, state.budgetPreference, state.completedNodeIds, generatedAt],
  );

  // The plan appears only after loading, so a link such as #resources needs scrolling to by hand.
  useEffect(() => {
    if (!ready) return;
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [ready]);

  function handleReset(scope: ResetScope, message: string): void {
    dispatch({ type: "reset", scope });
    setNotice(message);
    noticeRef.current?.focus();
  }

  if (!ready) {
    return (
      <div
        aria-busy="true"
        data-testid="plan-placeholder"
        className="min-h-96 animate-pulse rounded-xl bg-line motion-reduce:animate-none"
      >
        <span className="sr-only">Loading your plan</span>
      </div>
    );
  }

  const role = state.selectedRole ? getRole(state.selectedRole) : undefined;
  const progress = role ? getProgress(role.id, state.completedNodeIds) : null;

  return (
    <div className="space-y-12">
      <div ref={noticeRef} tabIndex={-1} role="status" className="focus:outline-none">
        {notice ? (
          <p className="rounded-lg border border-line-strong border-l-4 border-l-accent bg-surface p-4 font-semibold">
            {notice}
          </p>
        ) : null}
      </div>

      {!role || !planExport || !progress ? (
        <section aria-labelledby="no-plan-title">
          <h2 id="no-plan-title" className="text-2xl font-semibold">
            Choose a career path first
          </h2>
          <p className="mt-2 max-w-2xl text-muted">
            Your plan is built around the path you choose and the time you have each week. Take the short
            quiz for suggestions, or look at every career and pick one yourself.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Link href={ROUTES.discover} className={buttonClasses("primary")}>
              Find my career path
            </Link>
            <Link href={ROUTES.explore} className={buttonClasses("secondary")}>
              Explore all careers
            </Link>
          </div>
        </section>
      ) : (
        <>
          <p className="hidden print:block">
            Plan for {role.title}. Created {planExport.generatedAt.slice(0, 10)}. {state.weeklyHours} hours a
            week. {BUDGET_LABEL[state.budgetPreference]}.
          </p>

          <section aria-labelledby="glance-title" className="space-y-5">
            <h2 id="glance-title" className="text-2xl font-semibold">
              Your plan: {role.title}
            </h2>

            <div className="max-w-md space-y-2">
              <ProgressBar value={progress.percent} label={`${role.title} roadmap progress`} />
              <p className="text-sm text-muted">
                {progress.percent}% complete. {planExport.progress.completedNodeCount} of{" "}
                {planExport.progress.totalNodeCount} topics done.
              </p>
            </div>

            <p aria-live="polite" className="text-lg">
              {planExport.plan.isComplete
                ? "You have finished every topic on this roadmap."
                : `About ${formatWeeks(planExport.plan.totalWeeks)} at ${state.weeklyHours} hours a week, with ${formatHours(
                    planExport.plan.totalRemainingHours,
                  )} still to go.`}
            </p>

            <PlanSettings />

            <p className="text-sm text-muted print:hidden">
              {meta.storageMode === "persistent"
                ? "Your progress is saved automatically on this device."
                : "This browser cannot save your progress. Print or save this plan as a PDF to keep a copy."}
            </p>
            <p className="max-w-2xl text-sm text-muted">{planExport.disclaimer}</p>

            <div className="flex flex-wrap gap-3 print:hidden">
              <Link href={roadmapPath(role.id)} className={buttonClasses("secondary")}>
                Back to my roadmap
              </Link>
              <Link href={ROUTES.explore} className={buttonClasses("ghost")}>
                Change my path
              </Link>
            </div>
          </section>

          {planExport.plan.isComplete ? null : (
            <>
              <FirstSevenDaysSection
                firstSevenDays={planExport.firstSevenDays}
                resources={planExport.resources}
              />
              <WeeklySchedule plan={planExport.plan} />
            </>
          )}

          <ResourcesSection resources={planExport.resources} />
          <CertificationOptions certifications={planExport.certifications} />
          <PortfolioChecklist portfolio={planExport.portfolio} />
          <ReadinessSection readiness={planExport.readiness} />
          <ExportControls fileName={getExportFileName(planExport)} />
        </>
      )}

      <ResetControls onReset={handleReset} />
    </div>
  );
}