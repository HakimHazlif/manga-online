'use client';

import DeleteConfirmation from '@/components/ui/DeleteConfirmation';
import Pagination from '@/components/ui/Pagination';
import DashboardPanel from '@/features/dashboard/components/dashboardPanel';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { LuPlus, LuTags } from 'react-icons/lu';
import { ManagedCategory } from '../types/category';
import { useManagedCategories } from '../hooks/useManagedCategories';
import { useCategoryMutations } from '../hooks/useCategoryMutations';
import CategoryItem from './CategoryItem';
import CategoryFormDialog from './CategoryFormDialog';

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; category: ManagedCategory }
  | { type: 'delete'; category: ManagedCategory }
  | null;

const CategoriesManager = () => {
  const router = useRouter();
  const page = Number(useSearchParams().get('page')) || 1;
  const { permissions } = usePermissions();
  const { data, isLoading, isError, refetch } = useManagedCategories(page);
  const { remove } = useCategoryMutations();
  const [dialog, setDialog] = useState<DialogState>(null);

  const categories = data?.data ?? [];
  const totalPages = data?.pagination.pages ?? 0;
  const canAdd = permissions.has('add_category');
  const canOpen = permissions.has('manage_category_list');
  const canEdit = permissions.has('edit_category');
  const canDelete = permissions.has('delete_category');

  const closeDialog = () => setDialog(null);

  const deleteCategory = (id: string) => {
    if (remove.isPending) return;

    remove.mutate(id, {
      onSuccess: () => {
        // Do not stay on a page that has just become empty.
        if (categories.length === 1 && page > 1)
          router.replace(`?page=${page - 1}`);
      },
      onSettled: closeDialog,
    });
  };

  return (
    <>
      <DashboardPanel
        title="التصنيفات"
        description="لا يمكن حذف تصنيف مرتبط بمانجا"
        Icon={LuTags}
        isLoading={isLoading}
        isError={isError}
        isEmpty={categories.length === 0}
        onRetry={() => refetch()}
        action={
          canAdd && (
            <button
              type="button"
              onClick={() => setDialog({ type: 'create' })}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
            >
              <LuPlus aria-hidden="true" />
              إضافة تصنيف
            </button>
          )
        }
      >
        <ul className="space-y-1">
          {categories.map((category) => (
            <CategoryItem
              key={category.id}
              category={category}
              canOpen={canOpen}
              canEdit={canEdit}
              canDelete={canDelete}
              onEdit={() => setDialog({ type: 'edit', category })}
              onDelete={() => setDialog({ type: 'delete', category })}
            />
          ))}
        </ul>

        {totalPages > 1 && (
          <nav
            aria-label="صفحات التصنيفات"
            className="mt-4 flex justify-center overflow-x-auto"
          >
            <Pagination totalPages={totalPages} />
          </nav>
        )}
      </DashboardPanel>

      {dialog?.type === 'create' && (
        <CategoryFormDialog onClose={closeDialog} />
      )}
      {dialog?.type === 'edit' && (
        <CategoryFormDialog category={dialog.category} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <DeleteConfirmation
          itemName={`التصنيف "${dialog.category.name}"`}
          isDeleting={remove.isPending}
          onClose={closeDialog}
          onDelete={() => deleteCategory(dialog.category.id)}
        />
      )}
    </>
  );
};

export default CategoriesManager;
