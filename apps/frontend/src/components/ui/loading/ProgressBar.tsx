type ProgressBarProps = {
  /** 0 to 100. */
  value: number;
  /** Accessible name, e.g. what is being sent. */
  label: string;
  className?: string;
};

/** A thin determinate progress bar. */
const ProgressBar = ({ value, label, className = '' }: ProgressBarProps) => {
  const percent = Math.min(100, Math.max(0, Math.round(value)));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={`h-1.5 w-full overflow-hidden bg-primary-500/25 ${className}`}
    >
      <div
        className="h-full rounded-full bg-primary-500 transition-[width] duration-300 ease-out motion-reduce:transition-none"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};

export default ProgressBar;
