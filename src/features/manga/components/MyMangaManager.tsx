'use client';

import DeleteConfirmation from '@/components/ui/DeleteConfirmation';
import Pagination from '@/components/ui/Pagination';
import DashboardPanel from '@/features/dashboard/components/dashboardPanel';
import { useMangaStatuses } from '@/features/dashboard/hooks/useMangaStatuses';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { useState } from 'react';
import { LuBookOpen, LuPlus } from 'react-icons/lu';
import { useMangaListParams } from '../hooks/useMangaListParams';
import { useMangaMutations } from '../hooks/useMangaMutations';
import { useMyManga } from '../hooks/useMyManga';
import { Manga } from '../types/manga';
import { getMangaPermissions } from '../utils/getMangaPermissions';
import MangaFormDialog from './MangaFormDialog';
import MangaListControls from './MangaListControls';
import MyMangaItem from './MyMangaItem';

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; manga: Manga }
  | { type: 'delete'; manga: Manga }
  | null;

const MyMangaManager = () => {
  const { params } = useMangaListParams();
  const { id: userId } = useAppSelector(user);
  const { permissions } = usePermissions();
  const { data, isLoading, isError, refetch } = useMyManga(params);
  const { data: statuses = [] } = useMangaStatuses();
  const { remove } = useMangaMutations();
  const [dialog, setDialog] = useState<DialogState>(null);

  const mangaList = data?.data ?? [];
  const totalPages = data?.pagination.pages ?? 0;
  const canAdd = permissions.has('add_manga');
  const statusLabels = new Map(statuses.map(({ id, label }) => [id, label]));

  const closeDialog = () => setDialog(null);

  const deleteManga = (manga: Manga) =>
    remove.mutate(manga.id, { onSuccess: closeDialog });

  return (
    <>
      <DashboardPanel
        title="مانجاتي"
        description="العناوين التي أضفتها إلى الموقع"
        Icon={LuBookOpen}
        isLoading={isLoading}
        isError={isError}
        isEmpty={false}
        onRetry={() => refetch()}
        toolbar={<MangaListControls />}
        action={
          canAdd && (
            <button
              type="button"
              onClick={() => setDialog({ type: 'create' })}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
            >
              <LuPlus aria-hidden="true" />
              إضافة مانجا
            </button>
          )
        }
      >
        {mangaList.length === 0 ? (
          <p className="py-8 text-center text-sm text-color-4" role="status">
            لا توجد مانجا مطابقة
          </p>
        ) : (
          <ul className="space-y-1">
            {mangaList.map((manga) => {
              const { canEdit, canDelete } = getMangaPermissions(
                permissions,
                manga,
                userId,
              );

              return (
                <MyMangaItem
                  key={manga.id}
                  manga={manga}
                  statusLabel={statusLabels.get(manga.statusId)}
                  canEdit={canEdit}
                  canDelete={canDelete}
                  onEdit={() => setDialog({ type: 'edit', manga })}
                  onDelete={() => setDialog({ type: 'delete', manga })}
                />
              );
            })}
          </ul>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="صفحات المانجا"
            className="mt-4 flex justify-center overflow-x-auto"
          >
            <Pagination totalPages={totalPages} />
          </nav>
        )}
      </DashboardPanel>

      {dialog?.type === 'create' && <MangaFormDialog onClose={closeDialog} />}
      {dialog?.type === 'edit' && (
        <MangaFormDialog manga={dialog.manga} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <DeleteConfirmation
          itemName={`"${dialog.manga.name}"`}
          isDeleting={remove.isPending}
          onClose={closeDialog}
          onDelete={() => deleteManga(dialog.manga)}
        />
      )}
    </>
  );
};

export default MyMangaManager;
