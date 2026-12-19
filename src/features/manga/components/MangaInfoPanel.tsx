import { goToDedicatedRouteViaMangaSlug } from '@/config/route';
import Image from 'next/image';
import Link from 'next/link';
import { LuExternalLink, LuEye, LuPencil, LuTrash2 } from 'react-icons/lu';
import { Manga } from '../types/manga';
import { formatMangaStat } from '../utils/formatMangaStat';
import { getCoverUrlFormat } from '../utils/getCoverUrlFormat';

const ACTION_BUTTON =
  'flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400';

type MangaInfoPanelProps = {
  manga: Manga;
  statusLabel?: string;
  typeLabel?: string;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

const Detail = ({ label, value }: { label: string; value?: string | null }) =>
  value ? (
    <div>
      <dt className="text-xs text-color-4">{label}</dt>
      <dd className="font-medium">
        <bdi>{value}</bdi>
      </dd>
    </div>
  ) : null;

/** What is known about one manga, and the actions the user may take on it. */
const MangaInfoPanel = ({
  manga,
  statusLabel,
  typeLabel,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: MangaInfoPanelProps) => (
  <div className="flex flex-col gap-5 sm:flex-row">
    <Image
      src={getCoverUrlFormat(manga.slug)}
      alt={`غلاف ${manga.name}`}
      width={160}
      height={224}
      className="h-56 w-40 shrink-0 self-center rounded-lg bg-surface-2 object-cover sm:self-start"
    />

    <div className="min-w-0 flex-1 space-y-4">
      <div>
        <h3 className="text-xl font-bold">
          <bdi>{manga.name}</bdi>
        </h3>
        <p className="flex items-center gap-1 text-sm text-color-4">
          <LuEye aria-hidden="true" />
          <bdi>{formatMangaStat(manga.views ?? 0)}</bdi>
          <span>مشاهدة</span>
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm lg:grid-cols-3">
        <Detail label="الرابط" value={manga.slug} />
        <Detail label="الأسماء الأخرى" value={manga.otherNames} />
        <Detail label="الحالة" value={statusLabel} />
        <Detail label="النوع" value={typeLabel} />
        <Detail label="المؤلف" value={manga.author} />
        <Detail label="الرسام" value={manga.artist} />
        <Detail label="سنة الإصدار" value={manga.releaseDate} />
      </dl>

      {(manga.hot || manga.caution) && (
        <p className="flex flex-wrap gap-2 text-xs font-semibold">
          {Boolean(manga.hot) && (
            <span className="rounded-full bg-orange-500/15 px-3 py-1 text-orange-600">
              ساخنة
            </span>
          )}
          {Boolean(manga.caution) && (
            <span className="rounded-full bg-red-500/15 px-3 py-1 text-red-600">
              محتوى للبالغين
            </span>
          )}
        </p>
      )}

      {manga.categories && manga.categories.length > 0 && (
        <ul aria-label="التصنيفات" className="flex flex-wrap gap-2">
          {manga.categories.map(({ id, name }) => (
            <li
              key={id}
              className="rounded-full bg-surface-2 px-3 py-1 text-xs text-color-3"
            >
              {name}
            </li>
          ))}
        </ul>
      )}

      {manga.summary && (
        <p className="line-clamp-4 text-sm text-color-3">{manga.summary}</p>
      )}

      <div className="flex flex-wrap gap-2">
        {canEdit && (
          <button
            type="button"
            onClick={onEdit}
            className={`${ACTION_BUTTON} bg-primary-500 text-white hover:bg-primary-600`}
          >
            <LuPencil aria-hidden="true" />
            تعديل المانجا
          </button>
        )}
        {canDelete && (
          <button
            type="button"
            onClick={onDelete}
            className={`${ACTION_BUTTON} text-red-600 hover:bg-red-500/10`}
          >
            <LuTrash2 aria-hidden="true" />
            حذف المانجا
          </button>
        )}
        <Link
          href={goToDedicatedRouteViaMangaSlug(manga.slug, 'chapters')}
          className={`${ACTION_BUTTON} text-color-3 hover:bg-surface-2`}
        >
          <LuExternalLink aria-hidden="true" />
          عرض في الموقع
        </Link>
      </div>
    </div>
  </div>
);

export default MangaInfoPanel;
