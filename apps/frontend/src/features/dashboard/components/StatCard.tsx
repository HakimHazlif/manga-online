import { formatMangaStat } from '@/features/manga/utils/formatMangaStat';
import { IconType } from 'react-icons';
import { LuTrendingUp } from 'react-icons/lu';
import { CountStat } from '@manga-online/contracts';
import { formatFullNumber } from '@/lib/number.helpers';

const StatCard = ({
  label,
  stat,
  Icon,
}: {
  label: string;
  stat: CountStat;
  Icon: IconType;
}) => (
  <li className="relative overflow-hidden rounded-2xl border border-color-6/20 bg-surface-1 p-4 shadow-md transition-transform hover:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none sm:p-5">
    <span
      className="absolute inset-y-0 right-0 w-1 bg-primary-400"
      aria-hidden="true"
    />

    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-color-4">{label}</p>
        <p
          className="mt-1 text-3xl font-extrabold"
          title={formatFullNumber(stat.total)}
        >
          <bdi>{formatMangaStat(stat.total)}</bdi>
        </p>
      </div>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-500/15 text-primary-600 dark:text-primary-200">
        <Icon size={22} aria-hidden="true" />
      </span>
    </div>

    <p className="mt-3 flex flex-wrap items-center gap-1.5 text-sm text-color-4">
      <LuTrendingUp aria-hidden="true" />
      <bdi className="font-bold text-color-2">
        +{formatFullNumber(stat.recent)}
      </bdi>
      خلال آخر 30 يوماً
    </p>
  </li>
);

export default StatCard;
