"use client";

import { useState } from "react";
import type { ResetScope } from "@/app/types/user-state";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface ResetCopy {
  title: string;
  description: string;
  confirmLabel: string;
  done: string;
}

const COPY: Record<ResetScope, ResetCopy> = {
  progress: {
    title: "Clear your progress?",
    description:
      "This unticks every topic you have marked complete. Your chosen path and settings stay as they are. It cannot be undone.",
    confirmLabel: "Yes, clear my progress",
    done: "Your progress has been cleared.",
  },
  all: {
    title: "Reset everything?",
    description:
      "This removes everything saved on this device: your chosen path, quiz answers, progress and settings. It cannot be undone.",
    confirmLabel: "Yes, reset everything",
    done: "Everything has been reset. You are starting fresh.",
  },
};

interface ResetControlsProps {
  /** Called after the learner confirms, with a message to announce. */
  onReset: (scope: ResetScope, message: string) => void;
}

/** Two ways to start over, each behind a confirmation. */
export function ResetControls({ onReset }: ResetControlsProps) {
  const [pending, setPending] = useState<ResetScope | null>(null);
  const copy = pending ? COPY[pending] : null;

  return (
    <section aria-labelledby="reset-title" className="print:hidden">
      <h2 id="reset-title" className="text-2xl font-semibold">
        Start over
      </h2>
      <p className="mt-2 max-w-2xl text-muted">
        Everything is stored only on this device. You can clear your progress, or reset everything. You
        will be asked to confirm first.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => setPending("progress")} className={buttonClasses("secondary")}>
          Clear my progress
        </button>
        <button type="button" onClick={() => setPending("all")} className={buttonClasses("secondary")}>
          Reset everything
        </button>
      </div>

      <ConfirmDialog
        open={pending !== null}
        title={copy?.title ?? ""}
        description={copy?.description ?? ""}
        confirmLabel={copy?.confirmLabel ?? ""}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) onReset(pending, COPY[pending].done);
          setPending(null);
        }}
      />
    </section>
  );
}