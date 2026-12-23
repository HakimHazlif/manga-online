import { formatMangaStat } from '@/features/manga/utils/formatMangaStat';
import { getCoverUrlFormat } from '@/features/manga/utils/getCoverUrlFormat';
import { Manga } from '@/features/manga/types/manga';
import Image from 'next/image';
import Link from 'next/link';
import { LuEye, LuUnlink } from 'react-icons/lu';

type CategoryMangaItemProps = {
  manga: Manga;
  statusLabel?: string;
  isSelected: boolean;
  onToggle: () => void;
  onUnbind: () => void;
};

/** A manga bound to the category: a checkbox for bulk actions and a single unbind. */
const CategoryMangaItem = ({
  manga,
  statusLabel,
  isSelected,
  onToggle,
  onUnbind,
}: CategoryMangaItemProps) => {
  const { id, name, slug, views } = manga;

  return (
    <li className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-hover">
      <input
        type="checkbox"
        checked={isSelected}
        onChange={onToggle}
        aria-label={`تحديد ${name}`}
        className="size-5 shrink-0 cursor-pointer accent-primary-500"
      />

      <Link
        href={`/dashboard/manga/${id}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-primary-400"
      >
        <Image
          src={getCoverUrlFormat(slug)}
          alt=""
          width={44}
          height={64}
          className="h-16 w-11 shrink-0 rounded-md bg-surface-2 object-cover"
        />
        <span className="min-w-0">
          <span className="block truncate font-semibold">
            <bdi>{name}</bdi>
          </span>
          <span className="flex flex-wrap items-center gap-x-3 text-sm text-color-4">
            {statusLabel && <span>{statusLabel}</span>}
            <span className="flex items-center gap-1">
              <LuEye aria-hidden="true" />
              <bdi>{formatMangaStat(views ?? 0)}</bdi>
              <span className="sr-only">مشاهدة</span>
            </span>
          </span>
        </span>
      </Link>

      <button
        type="button"
        onClick={onUnbind}
        aria-label={`فك ارتباط ${name} بالتصنيف`}
        title="فك الارتباط"
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-500/10 focus-visible:outline-2 focus-visible:outline-primary-400"
      >
        <LuUnlink size={18} aria-hidden="true" />
      </button>
    </li>
  );
};

export default CategoryMangaItem;
