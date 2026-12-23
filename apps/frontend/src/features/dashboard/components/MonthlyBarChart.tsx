import { formatFullNumber } from '@/lib/number.helpers';

type Point = {
  key: string;
  label: string;
  value: number;
};

const MonthlyBarChart = ({
  title,
  points,
}: {
  title: string;
  points: Point[];
}) => {
  const max = Math.max(1, ...points.map(({ value }) => value));
  const total = points.reduce((sum, { value }) => sum + value, 0);

  return (
    <figure className="min-w-0 rounded-xl bg-surface-3 p-3">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="font-semibold">{title}</span>
        <bdi className="text-xl font-extrabold">+{formatFullNumber(total)}</bdi>
      </figcaption>

      <ul className="mt-6 flex h-32 items-stretch gap-0.5 border-b border-color-6/40">
        {points.map(({ key, label, value }) => (
          <li key={key} className="flex min-w-0 flex-1">
            <button
              type="button"
              aria-label={`${label}: ${formatFullNumber(value)}`}
              className="group flex w-full cursor-default flex-col items-center justify-end rounded-t focus-visible:outline-2 focus-visible:outline-primary-400"
            >
              <span
                className="relative w-full max-w-6 rounded-t bg-primary-500 transition-colors group-hover:bg-primary-300 group-focus-visible:bg-primary-300 dark:bg-primary-400"
                style={{ height: `${(value / max) * 100}%` }}
              >
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md bg-surface-1 px-2 py-0.5 text-sm font-bold text-color-1 shadow-md group-hover:block group-focus-visible:block">
                  <bdi>{formatFullNumber(value)}</bdi>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div
        className="mt-1 flex gap-0.5 text-xs text-color-4"
        aria-hidden="true"
      >
        {points.map(({ key, label }) => (
          <span key={key} className="min-w-0 flex-1 truncate text-center">
            {label}
          </span>
        ))}
      </div>
    </figure>
  );
};

export default MonthlyBarChart;
