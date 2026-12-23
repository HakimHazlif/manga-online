import Link from 'next/link';
import Image from 'next/image';
import { LuEye, LuPencil, LuTrash2 } from 'react-icons/lu';
import { formatMangaStat } from '../utils/formatMangaStat';
import { getCoverUrlFormat } from '../utils/getCoverUrlFormat';
import { Manga } from '../types/manga';

const ACTION_BUTTON =
  'flex size-10 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-primary-400';

type MyMangaItemProps = {
  manga: Manga;
  statusLabel?: string;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

const MyMangaItem = ({
  manga,
  statusLabel,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: MyMangaItemProps) => {
  const { id, name, slug, views } = manga;

  return (
    <li className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-hover">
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

      {canEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`تعديل ${name}`}
          className={`${ACTION_BUTTON} text-color-3 hover:bg-surface-2`}
        >
          <LuPencil size={18} aria-hidden="true" />
        </button>
      )}
      {canDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`حذف ${name}`}
          className={`${ACTION_BUTTON} text-red-600 hover:bg-red-500/10`}
        >
          <LuTrash2 size={18} aria-hidden="true" />
        </button>
      )}
    </li>
  );
};

export default MyMangaItem;
