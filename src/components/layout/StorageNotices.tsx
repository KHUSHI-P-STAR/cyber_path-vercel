"use client";

import { useState } from "react";
import { useUserState } from "@/hooks/useUserState";
import { buttonClasses } from "@/components/ui/buttonStyles";

const noticeClasses =
  "rounded-lg border border-line-strong border-l-4 border-l-accent bg-surface p-4 text-sm";

/**
 * Tells the learner when saving is not working or saved data could not be read.
 * Nothing is shown while loading, and nothing is shown when everything is fine.
 */
export function StorageNotices() {
  const { meta } = useUserState();
  const [recoveredDismissed, setRecoveredDismissed] = useState(false);

  if (meta.hydration !== "ready") return null;

  const showMemoryOnly = meta.storageMode === "memory-only";
  const showRecovered = meta.recoveredFromCorruption && !recoveredDismissed;

  if (!showMemoryOnly && !showRecovered) return null;

  return (
    <div className="space-y-3 px-4 pt-4 sm:px-6 lg:px-10 print:hidden">
      {showMemoryOnly ? (
        <div role="status" className={noticeClasses}>
          <p className="font-semibold">Your progress cannot be saved here.</p>
          <p className="mt-1 text-muted">
            This browser is blocking storage or it is full, so your progress will be lost when you close
            this tab. You can keep using CyberPath, and you can export your plan from the My plan page
            to keep a copy.
          </p>
        </div>
      ) : null}

      {showRecovered ? (
        <div role="status" className={noticeClasses}>
          <p className="font-semibold">We could not read your saved progress.</p>
          <p className="mt-1 text-muted">
            We started with a clean slate. Nothing was sent anywhere, because CyberPath keeps everything on
            this device.
          </p>
          <button
            type="button"
            onClick={() => setRecoveredDismissed(true)}
            className={`${buttonClasses("secondary")} mt-3`}
          >
            Dismiss this message
          </button>
        </div>
      ) : null}
    </div>
  );
}