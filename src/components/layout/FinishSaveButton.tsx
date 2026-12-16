"use client";

import Link from "next/link";
import { useUserState } from "@/hooks/useUserState";
import { ROUTES } from "@/lib/routes";
import { buttonClasses } from "@/components/ui/buttonStyles";

/**
 * The explicit exit: opens the plan page, where the plan can be exported or printed.
 * Progress is saved automatically as you go; the note below says whether that is working.
 */
export function FinishSaveButton() {
  const { meta } = useUserState();
  const ready = meta.hydration === "ready";

  let note = "\u00a0";
  if (ready) {
    note =
      meta.storageMode === "persistent"
        ? "Progress is saved automatically on this device."
        : "This browser cannot save your progress. Export your plan to keep a copy.";
  }

  return (
    <div>
      <Link href={ROUTES.plan} className={`${buttonClasses("secondary")} w-full`}>
        Finish &amp; save plan
      </Link>
      <p className="mt-2 min-h-5 text-sm text-muted">{note}</p>
    </div>
  );
}