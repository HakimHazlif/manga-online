import { goToChapterPageRoute } from '@/config/route';
import { formatMangaStat } from '@/features/manga/utils/formatMangaStat';
import Link from 'next/link';
import { LuEye, LuPencil, LuTrash2 } from 'react-icons/lu';
import { ManagedChapter } from '../types/chapterManagement';

const ACTION_BUTTON =
  'flex size-10 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-primary-400';

type MyChapterItemProps = {
  chapter: ManagedChapter;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

const MyChapterItem = ({
  chapter,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: MyChapterItemProps) => {
  const { manga, number, name, slug, volume, views } = chapter;
  const label = `الفصل ${number} من ${manga.name}`;

  return (
    <li className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-hover">
      <Link
        href={goToChapterPageRoute(manga.slug, slug, '1')}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-primary-400"
      >
        <span className="flex h-12 min-w-12 shrink-0 items-center justify-center rounded-lg bg-primary-500/15 px-2 font-bold text-primary-600 dark:text-primary-200">
          <bdi>{number}</bdi>
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold">
            <bdi>{manga.name}</bdi>
            {name && (
              <span className="font-normal text-color-3">
                {' — '}
                <bdi>{name}</bdi>
              </span>
            )}
          </span>
          <span className="flex flex-wrap items-center gap-x-3 text-sm text-color-4">
            {volume && <span>المجلد {volume}</span>}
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
          aria-label={`تعديل ${label}`}
          className={`${ACTION_BUTTON} text-color-3 hover:bg-surface-2`}
        >
          <LuPencil size={18} aria-hidden="true" />
        </button>
      )}
      {canDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`حذف ${label}`}
          className={`${ACTION_BUTTON} text-red-600 hover:bg-red-500/10`}
        >
          <LuTrash2 size={18} aria-hidden="true" />
        </button>
      )}
    </li>
  );
};

export default MyChapterItem;
