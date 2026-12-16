"use client";

import { useState } from "react";
import type { StudyPlan } from "@/app/types/plan";
import { formatHours, formatWeeks } from "@/lib/format";
import { buttonClasses } from "@/components/ui/buttonStyles";

/** Weeks shown before "Show all". The printed plan always includes every week. */
const WEEKS_SHOWN = 4;

export function WeeklySchedule({ plan }: { plan: StudyPlan }) {
  const [expanded, setExpanded] = useState(false);
  const hiddenCount = Math.max(0, plan.weeks.length - WEEKS_SHOWN);

  return (
    <section aria-labelledby="weekly-title">
      <h2 id="weekly-title" className="text-2xl font-semibold">
        Week by week
      </h2>
      <p className="mt-2 max-w-2xl text-muted">
        Earlier topics come first. Larger topics are split across weeks, and each full week ends with a
        short reflection. These hours are planning estimates, so adjust them as you go.
      </p>

      <ol className="mt-4 space-y-3">
        {plan.weeks.map((week) => {
          const hidden = !expanded && week.weekNumber > WEEKS_SHOWN;
          return (
            <li
              key={week.weekNumber}
              className={`break-inside-avoid rounded-xl border border-line bg-surface p-4 ${
                hidden ? "hidden print:block" : ""
              }`}
            >
              <h3 className="font-semibold">
                Week {week.weekNumber}
                <span className="font-normal text-muted"> · {formatHours(week.totalHours)}</span>
              </h3>
              <ul className="mt-2 space-y-1">
                {week.tasks.map((task) => (
                  <li key={task.id}>
                    {task.title}
                    <span className="text-muted">
                      {" "}
                      · {formatHours(task.hours)}
                      {task.split ? ` · part ${task.split.part} of ${task.split.totalParts}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      {hiddenCount > 0 ? (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className={`${buttonClasses("secondary")} mt-4 print:hidden`}
        >
          {expanded ? "Show fewer weeks" : `Show all ${formatWeeks(plan.weeks.length)}`}
        </button>
      ) : null}
    </section>
  );
}