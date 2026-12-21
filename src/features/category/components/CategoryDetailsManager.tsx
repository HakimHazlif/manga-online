'use client';

import DeleteConfirmation from '@/components/ui/DeleteConfirmation';
import Pagination from '@/components/ui/Pagination';
import DashboardPanel from '@/features/dashboard/components/dashboardPanel';
import { useMangaStatuses } from '@/features/dashboard/hooks/useMangaStatuses';
import { useMangaListParams } from '@/features/manga/hooks/useMangaListParams';
import MangaListControls from '@/features/manga/components/MangaListControls';
import { Manga } from '@/features/manga/types/manga';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useId, useState } from 'react';
import {
  LuArrowRight,
  LuLink,
  LuPencil,
  LuTags,
  LuTrash2,
  LuUnlink,
} from 'react-icons/lu';
import {
  useCategoryManga,
  useManagedCategory,
} from '../hooks/useCategoryManga';
import { useCategoryMangaMutations } from '../hooks/useCategoryMangaMutations';
import { useCategoryMutations } from '../hooks/useCategoryMutations';
import BindMangaDialog from './BindMangaDialog';
import CategoryFormDialog from './CategoryFormDialog';
import CategoryMangaItem from './CategoryMangaItem';
import UnbindConfirmation from './UnbindConfirmation';

type DialogState =
  | { type: 'edit' }
  | { type: 'delete' }
  | { type: 'bind' }
  | { type: 'unbind-one'; manga: Manga }
  | { type: 'unbind-selected' }
  | { type: 'unbind-all' }
  | null;

const LIST_ROUTE = '/dashboard/categories';
const NO_SELECTION: ReadonlySet<string> = new Set();

const ACTION_BUTTON =
  'flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-primary-400';
const TOOL_BUTTON =
  'flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary-400 disabled:cursor-not-allowed disabled:opacity-50';

/**
 * `/dashboard/categories/[id]`: one category and its manga. Whoever has
 * `manage_category_list` may bind and unbind manga; editing and deleting the
 * category itself need `edit_category` and `delete_category` on top of it.
 * The backend checks every one of these permissions again.
 */
const CategoryDetailsManager = ({ categoryId }: { categoryId: string }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const countId = useId();
  const { params } = useMangaListParams();
  const { permissions } = usePermissions();
  const {
    data: category,
    isLoading: isCategoryLoading,
    isError: isCategoryError,
    refetch: refetchCategory,
  } = useManagedCategory(categoryId);
  const {
    data: mangaPage,
    isLoading: isMangaLoading,
    isError: isMangaError,
    refetch: refetchManga,
  } = useCategoryManga(categoryId, params);
  const { data: statuses = [] } = useMangaStatuses();
  const { remove } = useCategoryMutations();
  const { unbind, unbindMany, unbindAll } =
    useCategoryMangaMutations(categoryId);

  const [dialog, setDialog] = useState<DialogState>(null);
  // The selection belongs to one page of one filter set: it is dropped with it.
  const scope = JSON.stringify(params);
  const [selection, setSelection] = useState<{
    scope: string;
    ids: ReadonlySet<string>;
  }>({ scope, ids: NO_SELECTION });

  const mangaList = mangaPage?.data ?? [];
  const totalPages = mangaPage?.pagination.pages ?? 0;
  const statusLabels = new Map(statuses.map(({ id, label }) => [id, label]));

  const selectedIds = selection.scope === scope ? selection.ids : NO_SELECTION;
  const selectedManga = mangaList.filter(({ id }) => selectedIds.has(id));
  const allSelected =
    mangaList.length > 0 && selectedManga.length === mangaList.length;

  const mangaCount = category?.mangaCount ?? 0;
  const isBound = mangaCount > 0;
  const canEdit = permissions.has('edit_category');
  const canDelete = permissions.has('delete_category');

  const closeDialog = () => setDialog(null);
  const clearSelection = () => setSelection({ scope, ids: NO_SELECTION });

  const toggle = (id: string) => {
    const next = new Set(selectedIds);
    if (!next.delete(id)) next.add(id);
    setSelection({ scope, ids: next });
  };

  const toggleAll = () =>
    setSelection({
      scope,
      ids: allSelected ? NO_SELECTION : new Set(mangaList.map(({ id }) => id)),
    });

  const showPage = (page: number) => {
    const next = new URLSearchParams(searchParams.toString());
    if (page > 1) next.set('page', String(page));
    else next.delete('page');
    const query = next.toString();

    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  // Do not stay on a page that has just become empty.
  const leaveEmptyPage = (removed: number) => {
    if (params.page > 1 && removed >= mangaList.length)
      showPage(params.page - 1);
  };

  const unbindOne = (manga: Manga) =>
    unbind.mutate(manga.id, {
      onSuccess: () => {
        leaveEmptyPage(1);
        clearSelection();
      },
      onSettled: closeDialog,
    });

  const unbindSelected = () =>
    unbindMany.mutate(
      selectedManga.map(({ id }) => id),
      {
        onSuccess: ({ failed }) => {
          leaveEmptyPage(selectedManga.length - failed);
          clearSelection();
        },
        onSettled: closeDialog,
      },
    );

  const unbindEverything = () =>
    unbindAll.mutate(undefined, {
      onSuccess: () => {
        showPage(1);
        clearSelection();
      },
      onSettled: closeDialog,
    });

  // The category is gone: leave its page instead of showing a "not found".
  const deleteCategory = () =>
    remove.mutate(categoryId, {
      onSuccess: () => {
        closeDialog();
        router.replace(LIST_ROUTE);
      },
      // A refused delete: the count was stale, it is reloaded by the mutation.
      onError: closeDialog,
    });

  const renderManga = () => {
    if (mangaList.length === 0)
      return (
        <p className="py-8 text-center text-sm text-color-4" role="status">
          {isBound
            ? 'لا توجد مانجا مطابقة'
            : 'لا توجد مانجا مرتبطة بهذا التصنيف بعد'}
        </p>
      );

    return (
      <>
        <div className="mb-2 flex items-center gap-3 px-2">
          <input
            id="select-all-manga"
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
            className="size-5 shrink-0 cursor-pointer accent-primary-500"
          />
          <label
            htmlFor="select-all-manga"
            className="cursor-pointer text-sm text-color-3"
          >
            تحديد كل مانجا هذه الصفحة
          </label>
        </div>

        <ul className="space-y-1">
          {mangaList.map((manga) => (
            <CategoryMangaItem
              key={manga.id}
              manga={manga}
              statusLabel={statusLabels.get(manga.statusId)}
              isSelected={selectedIds.has(manga.id)}
              onToggle={() => toggle(manga.id)}
              onUnbind={() => setDialog({ type: 'unbind-one', manga })}
            />
          ))}
        </ul>

        {totalPages > 1 && (
          <nav
            aria-label="صفحات المانجا"
            className="mt-4 flex justify-center overflow-x-auto"
          >
            <Pagination totalPages={totalPages} />
          </nav>
        )}
      </>
    );
  };

  return (
    <div className="space-y-4">
      {permissions.has('manage_categories') && (
        <Link
          href={LIST_ROUTE}
          className="inline-flex items-center gap-2 rounded-lg text-sm text-color-3 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-primary-400"
        >
          <LuArrowRight aria-hidden="true" />
          العودة إلى التصنيفات
        </Link>
      )}

      <DashboardPanel
        title={category?.name ?? 'تفاصيل التصنيف'}
        description={
          isCategoryError ? 'قد لا تملك صلاحية إدارة هذا التصنيف' : undefined
        }
        Icon={LuTags}
        isLoading={isCategoryLoading}
        isError={isCategoryError}
        isEmpty={!category}
        onRetry={() => refetchCategory()}
        action={
          category && (canEdit || canDelete) ? (
            <div className="flex items-center gap-1">
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setDialog({ type: 'edit' })}
                  aria-label={`تعديل ${category.name}`}
                  className={`${ACTION_BUTTON} cursor-pointer text-color-3 hover:bg-surface-2`}
                >
                  <LuPencil size={18} aria-hidden="true" />
                </button>
              )}
              {canDelete && (
                // `aria-disabled` keeps the button focusable, so the reason is reachable.
                <button
                  type="button"
                  onClick={
                    isBound ? undefined : () => setDialog({ type: 'delete' })
                  }
                  aria-disabled={isBound}
                  aria-label={`حذف ${category.name}`}
                  aria-describedby={isBound ? countId : undefined}
                  title={isBound ? 'لا يمكن حذف تصنيف مرتبط بمانجا' : undefined}
                  className={`${ACTION_BUTTON} ${isBound ? 'cursor-not-allowed text-color-4 opacity-50' : 'cursor-pointer text-red-600 hover:bg-red-500/10'}`}
                >
                  <LuTrash2 size={18} aria-hidden="true" />
                </button>
              )}
            </div>
          ) : undefined
        }
      >
        {category && (
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-color-4">المعرّف في الرابط (slug)</dt>
              <dd>
                <bdi dir="ltr">{category.slug}</bdi>
              </dd>
            </div>
            <div>
              <dt className="text-color-4">المانجا المرتبطة</dt>
              <dd id={countId}>
                <bdi>{mangaCount}</bdi>
                {isBound && (
                  <span className="ms-2 text-color-4">
                    (لا يمكن حذف التصنيف قبل فك ارتباط مانجاه)
                  </span>
                )}
              </dd>
            </div>
          </dl>
        )}
      </DashboardPanel>

      {category && (
        <DashboardPanel
          title="مانجا التصنيف"
          description="فك الارتباط يزيل المانجا من التصنيف فقط ولا يحذفها"
          Icon={LuUnlink}
          isLoading={isMangaLoading}
          isError={isMangaError}
          isEmpty={false}
          onRetry={() => refetchManga()}
          toolbar={<MangaListControls />}
          action={
            <button
              type="button"
              onClick={() => setDialog({ type: 'bind' })}
              className={`${TOOL_BUTTON} bg-primary-500 text-white hover:bg-primary-600`}
            >
              <LuLink aria-hidden="true" />
              إضافة مانجا
            </button>
          }
        >
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDialog({ type: 'unbind-selected' })}
              disabled={selectedManga.length === 0}
              className={`${TOOL_BUTTON} text-red-600 hover:bg-red-500/10`}
            >
              <LuUnlink aria-hidden="true" />
              فك ارتباط المحدد
              {selectedManga.length > 0 && <bdi>({selectedManga.length})</bdi>}
            </button>
            <button
              type="button"
              onClick={() => setDialog({ type: 'unbind-all' })}
              disabled={!isBound}
              className={`${TOOL_BUTTON} text-red-600 hover:bg-red-500/10`}
            >
              <LuUnlink aria-hidden="true" />
              فك ارتباط الكل
            </button>
          </div>

          {renderManga()}
        </DashboardPanel>
      )}

      {category && dialog?.type === 'edit' && (
        <CategoryFormDialog category={category} onClose={closeDialog} />
      )}
      {category && dialog?.type === 'delete' && (
        <DeleteConfirmation
          itemName={`التصنيف "${category.name}"`}
          isDeleting={remove.isPending}
          onClose={closeDialog}
          onDelete={deleteCategory}
        />
      )}
      {category && dialog?.type === 'bind' && (
        <BindMangaDialog
          categoryId={category.id}
          categoryName={category.name}
          onClose={closeDialog}
        />
      )}
      {category && dialog?.type === 'unbind-one' && (
        <UnbindConfirmation
          itemName={`"${dialog.manga.name}"`}
          categoryName={category.name}
          isPending={unbind.isPending}
          onClose={closeDialog}
          onConfirm={() => unbindOne(dialog.manga)}
        />
      )}
      {category && dialog?.type === 'unbind-selected' && (
        <UnbindConfirmation
          itemName={`${selectedManga.length} مانجا محددة`}
          categoryName={category.name}
          isPending={unbindMany.isPending}
          onClose={closeDialog}
          onConfirm={unbindSelected}
        />
      )}
      {category && dialog?.type === 'unbind-all' && (
        <UnbindConfirmation
          itemName={`كل مانجا التصنيف (${mangaCount})`}
          categoryName={category.name}
          isPending={unbindAll.isPending}
          onClose={closeDialog}
          onConfirm={unbindEverything}
        />
      )}
    </div>
  );
};

export default CategoryDetailsManager;
