'use client';

import DeleteConfirmation from '@/components/ui/DeleteConfirmation';
import Pagination from '@/components/ui/Pagination';
import DashboardPanel from '@/features/dashboard/components/dashboardPanel';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { ReactNode, useState } from 'react';
import { LuPlus } from 'react-icons/lu';
import { MdOutlineMenuBook } from 'react-icons/md';
import { useChapterMutations } from '../hooks/useChapterMutations';
import { ManagedChapter } from '../types/chapterManagement';
import ChapterFormDialog from './ChapterFormDialog';
import MyChapterItem from './MyChapterItem';
import ChapterListControls, { ChapterFilterField } from './ChapterListControls';

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; chapter: ManagedChapter }
  | { type: 'delete'; chapter: ManagedChapter }
  | null;

/** What the panel needs from the list request (a `useQuery` result fits). */
export type ChapterListQuery = {
  data?: { data: ManagedChapter[]; pagination: { pages: number } };
  isLoading: boolean;
  isError: boolean;
  refetch: () => unknown;
};

type ChapterManagementPanelProps = {
  title: string;
  description: string;
  query: ChapterListQuery;
  /** The optional controls this list offers. */
  fields: readonly ChapterFilterField[];
  /** Shows the "add chapter" button and its dialog. */
  allowCreate?: boolean;
  /** Extra content in the header, e.g. a link. */
  action?: ReactNode;
};

/**
 * The chapter list with its controls, the pagination and the edit and delete
 * dialogs. It is shared by `/dashboard/chapters` and by a manga's page.
 *
 * Seeing a chapter and managing it are separate: every row the list returns
 * is shown, and only the rows the user may edit or delete get the buttons
 * (the backend checks it again on every request).
 */
const ChapterManagementPanel = ({
  title,
  description,
  query,
  fields,
  allowCreate = false,
  action,
}: ChapterManagementPanelProps) => {
  const { id: userId } = useAppSelector(user);
  const { permissions } = usePermissions();
  const { remove } = useChapterMutations();
  const [dialog, setDialog] = useState<DialogState>(null);

  const chapters = query.data?.data ?? [];
  const totalPages = query.data?.pagination.pages ?? 0;

  const canAddToAnyManga = permissions.has('add_chapter_to_any_manga');
  const canEditAny = permissions.has('edit_any_chapter');
  const canDeleteAny = permissions.has('delete_any_chapter');
  const canAdd = canAddToAnyManga || permissions.has('add_chapter');

  // Each action is judged on its own permission.
  const canEdit = (chapter: ManagedChapter) =>
    canEditAny ||
    (permissions.has('edit_chapter') && chapter.userId === userId);
  const canDelete = (chapter: ManagedChapter) =>
    canDeleteAny ||
    (permissions.has('delete_chapter') && chapter.userId === userId);

  const closeDialog = () => setDialog(null);

  return (
    <>
      <DashboardPanel
        title={title}
        description={description}
        Icon={MdOutlineMenuBook}
        isLoading={query.isLoading}
        isError={query.isError}
        isEmpty={false}
        toolbar={<ChapterListControls fields={fields} />}
        onRetry={() => query.refetch()}
        action={
          <div className="flex items-center gap-2">
            {action}
            {allowCreate && canAdd && (
              <button
                type="button"
                onClick={() => setDialog({ type: 'create' })}
                className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
              >
                <LuPlus aria-hidden="true" />
                إضافة فصل
              </button>
            )}
          </div>
        }
      >
        {chapters.length === 0 ? (
          <p className="py-8 text-center text-sm text-color-4" role="status">
            لا توجد فصول مطابقة
          </p>
        ) : (
          <ul className="space-y-1">
            {chapters.map((chapter) => (
              <MyChapterItem
                key={chapter.id}
                chapter={chapter}
                canEdit={canEdit(chapter)}
                canDelete={canDelete(chapter)}
                onEdit={() => setDialog({ type: 'edit', chapter })}
                onDelete={() => setDialog({ type: 'delete', chapter })}
              />
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="صفحات الفصول"
            className="mt-4 flex justify-center overflow-x-auto"
          >
            <Pagination totalPages={totalPages} />
          </nav>
        )}
      </DashboardPanel>

      {dialog?.type === 'create' && (
        <ChapterFormDialog
          canAddToAnyManga={canAddToAnyManga}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'edit' && (
        <ChapterFormDialog
          chapter={dialog.chapter}
          canAddToAnyManga={canAddToAnyManga}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteConfirmation
          itemName={`الفصل ${dialog.chapter.number} من "${dialog.chapter.manga.name}"`}
          isDeleting={remove.isPending}
          onClose={closeDialog}
          onDelete={() =>
            remove.mutate(dialog.chapter.id, { onSuccess: closeDialog })
          }
        />
      )}
    </>
  );
};

export default ChapterManagementPanel;
