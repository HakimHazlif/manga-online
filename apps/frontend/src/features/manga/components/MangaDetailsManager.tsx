'use client';

import DeleteConfirmation from '@/components/ui/DeleteConfirmation';
import { useComictypes } from '@/features/comictype/hooks/useComictypes';
import DashboardPanel from '@/features/dashboard/components/dashboardPanel';
import { useMangaStatuses } from '@/features/dashboard/hooks/useMangaStatuses';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LuArrowRight, LuBookOpen } from 'react-icons/lu';
import { useMangaMutations } from '../hooks/useMangaMutations';
import { useManagedManga } from '../hooks/useMyManga';
import { getMangaPermissions } from '../utils/getMangaPermissions';
import MangaFormDialog from './MangaFormDialog';
import MangaInfoPanel from './MangaInfoPanel';
import MangaChaptersSection from './MangaChaptersSection';

type DialogState = 'edit' | 'delete' | null;

const LIST_ROUTE = '/dashboard/manga';

/** `/dashboard/manga/[id]`: one manga, its actions and all of its chapters. */
const MangaDetailsManager = ({ mangaId }: { mangaId: string }) => {
  const router = useRouter();
  const { id: userId } = useAppSelector(user);
  const { permissions } = usePermissions();
  const { data: manga, isLoading, isError, refetch } = useManagedManga(mangaId);
  const { data: statuses = [] } = useMangaStatuses();
  const { data: types = [] } = useComictypes();
  const { remove } = useMangaMutations();
  const [dialog, setDialog] = useState<DialogState>(null);

  const { canEdit, canDelete } = manga
    ? getMangaPermissions(permissions, manga, userId)
    : { canEdit: false, canDelete: false };

  const closeDialog = () => setDialog(null);

  // The manga is gone: leave its page instead of showing a "not found".
  const deleteManga = () =>
    remove.mutate(mangaId, {
      onSuccess: () => {
        closeDialog();
        router.replace(LIST_ROUTE);
      },
    });

  return (
    <div className="space-y-4">
      <Link
        href={LIST_ROUTE}
        className="inline-flex items-center gap-2 rounded-lg text-sm text-color-3 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-primary-400"
      >
        <LuArrowRight aria-hidden="true" />
        العودة إلى المانجا
      </Link>

      <DashboardPanel
        title={manga?.name ?? 'تفاصيل المانجا'}
        description={
          isError ? 'قد لا تملك صلاحية إدارة هذه المانجا' : 'معلومات المانجا'
        }
        Icon={LuBookOpen}
        isLoading={isLoading}
        isError={isError}
        isEmpty={!manga}
        onRetry={() => refetch()}
      >
        {manga && (
          <MangaInfoPanel
            manga={manga}
            statusLabel={
              statuses.find(({ id }) => id === manga.statusId)?.label
            }
            typeLabel={types.find(({ id }) => id === manga.typeId)?.label}
            canEdit={canEdit}
            canDelete={canDelete}
            onEdit={() => setDialog('edit')}
            onDelete={() => setDialog('delete')}
          />
        )}
      </DashboardPanel>

      {/* Only a manga the backend let through gets its chapters requested. */}
      {manga && <MangaChaptersSection mangaId={manga.id} />}

      {manga && dialog === 'edit' && (
        <MangaFormDialog manga={manga} onClose={closeDialog} />
      )}
      {manga && dialog === 'delete' && (
        <DeleteConfirmation
          itemName={`"${manga.name}"`}
          isDeleting={remove.isPending}
          onClose={closeDialog}
          onDelete={deleteManga}
        />
      )}
    </div>
  );
};

export default MangaDetailsManager;
