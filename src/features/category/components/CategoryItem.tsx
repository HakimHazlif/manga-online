import Link from 'next/link';
import { useId } from 'react';
import { LuPencil, LuTrash2 } from 'react-icons/lu';
import { ManagedCategory } from '../types/category';

const ACTION_BUTTON =
  'flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-primary-400';

type CategoryItemProps = {
  category: ManagedCategory;
  /** `manage_category_list`: the name opens the category's page. */
  canOpen: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

const CategoryItem = ({
  category,
  canOpen,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: CategoryItemProps) => {
  const countId = useId();
  const { name, slug, mangaCount } = category;
  const isBound = mangaCount > 0;

  return (
    <li className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-hover">
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">
          {canOpen ? (
            <Link
              href={`/dashboard/categories/${category.id}`}
              className="rounded-lg hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-primary-400"
            >
              <bdi>{name}</bdi>
            </Link>
          ) : (
            <bdi>{name}</bdi>
          )}
        </p>
        <p className="flex flex-wrap items-center gap-x-3 text-sm text-color-4">
          <bdi dir="ltr" className="max-w-full truncate">
            {slug}
          </bdi>
          <span id={countId}>
            {isBound ? `المانجا المرتبطة: ${mangaCount}` : 'غير مرتبط بمانجا'}
          </span>
        </p>
      </div>

      {canEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`تعديل ${name}`}
          className={`${ACTION_BUTTON} cursor-pointer text-color-3 hover:bg-surface-2`}
        >
          <LuPencil size={18} aria-hidden="true" />
        </button>
      )}
      {canDelete && (
        // `aria-disabled` keeps the button focusable, so the reason is reachable.
        <button
          type="button"
          onClick={isBound ? undefined : onDelete}
          aria-disabled={isBound}
          aria-label={`حذف ${name}`}
          aria-describedby={isBound ? countId : undefined}
          title={isBound ? 'لا يمكن حذف تصنيف مرتبط بمانجا' : undefined}
          className={`${ACTION_BUTTON} ${isBound ? 'cursor-not-allowed text-color-4 opacity-50' : 'cursor-pointer text-red-600 hover:bg-red-500/10'}`}
        >
          <LuTrash2 size={18} aria-hidden="true" />
        </button>
      )}
    </li>
  );
};

export default CategoryItem;
