"use client";

import { useUserState } from "@/hooks/useUserState";
import { BUDGET_LABEL } from "@/lib/content/labels";
import { BUDGET_OPTIONS, WEEKLY_HOURS_OPTIONS } from "@/lib/storage/schema";

const optionClasses =
  "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line-strong bg-surface p-3 hover:bg-canvas has-[:checked]:border-accent";

/** Weekly time and budget. Changing either rebuilds the schedule and the resource list. */
export function PlanSettings() {
  const { state, dispatch } = useUserState();

  return (
    <div className="grid gap-6 md:grid-cols-2 print:hidden">
      <fieldset>
        <legend className="font-semibold">Hours you can study each week</legend>
        <ul className="mt-2 space-y-2">
          {WEEKLY_HOURS_OPTIONS.map((hours) => (
            <li key={hours}>
              <label className={optionClasses}>
                <input
                  type="radio"
                  name="weekly-hours"
                  checked={state.weeklyHours === hours}
                  onChange={() => dispatch({ type: "set-weekly-hours", hours })}
                  className="size-5 shrink-0 accent-accent"
                />
                <span>{hours} hours a week</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset>
        <legend className="font-semibold">Learning budget</legend>
        <ul className="mt-2 space-y-2">
          {BUDGET_OPTIONS.map((budget) => (
            <li key={budget}>
              <label className={optionClasses}>
                <input
                  type="radio"
                  name="budget"
                  checked={state.budgetPreference === budget}
                  onChange={() => dispatch({ type: "set-budget-preference", budget })}
                  className="size-5 shrink-0 accent-accent"
                />
                <span>{BUDGET_LABEL[budget]}</span>
              </label>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">
          Your budget only changes which resources are shown. It never limits which careers you can choose.
        </p>
      </fieldset>
    </div>
  );
}