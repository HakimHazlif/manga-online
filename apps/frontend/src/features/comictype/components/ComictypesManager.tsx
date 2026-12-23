'use client';

import DeleteConfirmation from '@/components/ui/DeleteConfirmation';
import Pagination from '@/components/ui/Pagination';
import DashboardPanel from '@/features/dashboard/components/dashboardPanel';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { LuPlus, LuShapes } from 'react-icons/lu';
import { useComictypeMutations } from '../hooks/useComictypeMutations';
import { useManagedComictypes } from '../hooks/useManagedComictypes';
import { ManagedComictype } from '../types/comictype';
import ComictypeFormDialog from './ComictypeFormDialog';
import ComictypeItem from './ComictypeItem';

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; comictype: ManagedComictype }
  | { type: 'delete'; comictype: ManagedComictype }
  | null;

const ComictypesManager = () => {
  const page = Number(useSearchParams().get('page')) || 1;
  const router = useRouter();
  const pathname = usePathname();
  const { permissions } = usePermissions();
  const { data, isLoading, isError, refetch } = useManagedComictypes(page);
  const { remove } = useComictypeMutations();
  const [dialog, setDialog] = useState<DialogState>(null);

  const comictypes = data?.data ?? [];
  const totalPages = data?.pagination.pages ?? 0;

  const canAdd = permissions.has('add_comictype');
  const canEdit = permissions.has('edit_comictype');
  const canDelete = permissions.has('delete_comictype');

  const closeDialog = () => setDialog(null);

  const handleDelete = (id: string) =>
    remove.mutate(id, {
      onSuccess: () => {
        closeDialog();
        // Do not stay on a page that the deletion left empty.
        if (page > 1 && comictypes.length === 1)
          router.replace(`${pathname}?page=${page - 1}`);
      },
      onError: closeDialog,
    });

  return (
    <>
      <DashboardPanel
        title="أنواع المانجا"
        description="الأنواع التي يمكن ربطها بالمانجا"
        Icon={LuShapes}
        isLoading={isLoading}
        isError={isError}
        isEmpty={comictypes.length === 0}
        onRetry={() => refetch()}
        action={
          canAdd && (
            <button
              type="button"
              onClick={() => setDialog({ type: 'create' })}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
            >
              <LuPlus aria-hidden="true" />
              إضافة نوع
            </button>
          )
        }
      >
        <ul className="space-y-1">
          {comictypes.map((comictype) => (
            <ComictypeItem
              key={comictype.id}
              comictype={comictype}
              canEdit={canEdit}
              canDelete={canDelete}
              onEdit={() => setDialog({ type: 'edit', comictype })}
              onDelete={() => setDialog({ type: 'delete', comictype })}
            />
          ))}
        </ul>

        {totalPages > 1 && (
          <nav
            aria-label="صفحات أنواع المانجا"
            className="mt-4 flex justify-center overflow-x-auto"
          >
            <Pagination totalPages={totalPages} />
          </nav>
        )}
      </DashboardPanel>

      {dialog?.type === 'create' && (
        <ComictypeFormDialog onClose={closeDialog} />
      )}
      {dialog?.type === 'edit' && (
        <ComictypeFormDialog
          comictype={dialog.comictype}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteConfirmation
          itemName={`النوع "${dialog.comictype.label}"`}
          isDeleting={remove.isPending}
          onClose={closeDialog}
          onDelete={() => handleDelete(dialog.comictype.id)}
        />
      )}
    </>
  );
};

export default ComictypesManager;
