import { useId } from 'react';
import { LuPencil, LuTrash2 } from 'react-icons/lu';
import { ManagedComictype } from '../types/comictype';

const ACTION_BUTTON =
  'flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-primary-400 disabled:cursor-not-allowed disabled:opacity-40';

type ComictypeItemProps = {
  comictype: ManagedComictype;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

const ComictypeItem = ({
  comictype,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: ComictypeItemProps) => {
  const { label, mangaCount } = comictype;
  const reasonId = useId();
  const isInUse = mangaCount > 0;

  return (
    <li className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-hover">
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">
          <bdi>{label}</bdi>
        </p>
        <p className="text-sm text-color-4">
          عدد المانجا: <bdi>{mangaCount}</bdi>
          {canDelete && isInUse && (
            <span id={reasonId}> — لا يمكن حذف نوع مرتبط بمانجا</span>
          )}
        </p>
      </div>

      {canEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`تعديل النوع ${label}`}
          className={`${ACTION_BUTTON} text-color-3 hover:bg-surface-2`}
        >
          <LuPencil size={18} aria-hidden="true" />
        </button>
      )}
      {canDelete && (
        <button
          type="button"
          onClick={onDelete}
          disabled={isInUse}
          aria-label={`حذف النوع ${label}`}
          aria-describedby={isInUse ? reasonId : undefined}
          className={`${ACTION_BUTTON} text-red-600 enabled:hover:bg-red-500/10`}
        >
          <LuTrash2 size={18} aria-hidden="true" />
        </button>
      )}
    </li>
  );
};

export default ComictypeItem;
