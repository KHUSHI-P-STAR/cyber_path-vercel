"use client";

import Link from "next/link";
import { useUserState } from "@/hooks/useUserState";
import { getContinueTarget } from "@/lib/navigation";
import { buttonClasses } from "@/components/ui/buttonStyles";

interface ContinueLearningButtonProps {
  /** A shorter label for the narrow mobile header. The full label is still the accessible name. */
  compact?: boolean;
}

/**
 * The always-available "Continue learning" action.
 * Until saved state has been read, a same-sized placeholder is shown so nothing jumps or flashes.
 */
export function ContinueLearningButton({ compact = false }: ContinueLearningButtonProps) {
  const { state, meta } = useUserState();

  if (meta.hydration !== "ready") {
    return (
      <div
        aria-hidden="true"
        data-testid="continue-placeholder"
        className={`animate-pulse rounded-lg bg-line motion-reduce:animate-none ${
          compact ? "h-11 w-28" : "h-11 w-full"
        }`}
      />
    );
  }

  const target = getContinueTarget(state);

  return (
    <div>
      <Link
        href={target.href}
        aria-label={compact ? target.label : undefined}
        className={`${buttonClasses("primary")} ${compact ? "" : "w-full"}`}
      >
        {compact ? target.shortLabel : target.label}
      </Link>
      {!compact && target.detail ? (
        <p className="mt-2 text-sm text-muted">
          {target.kind === "learn" ? `Next: ${target.detail}` : target.detail}
        </p>
      ) : null}
    </div>
  );
}