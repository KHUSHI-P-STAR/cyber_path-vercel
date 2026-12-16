interface ProgressBarProps {
  /** 0 to 100. Values outside that range are clamped. */
  value: number;
  /** Describes what is being measured, for screen readers. */
  label: string;
}

/** A progress bar that does not depend on colour alone: show the percentage in text beside it. */
export function ProgressBar({ value, label }: ProgressBarProps) {
  const percent = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-3 w-full overflow-hidden rounded-full bg-line"
    >
      <div className="h-full rounded-full bg-accent-text" style={{ width: `${percent}%` }} />
    </div>
  );
}