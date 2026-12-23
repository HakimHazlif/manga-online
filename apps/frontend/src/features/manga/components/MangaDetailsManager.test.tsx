import { makeManga } from '@/__test__/utils/dashboardManga';
import { useComictypes } from '@/features/comictype/hooks/useComictypes';
import { useMangaStatuses } from '@/features/dashboard/hooks/useMangaStatuses';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import { useMangaMutations } from '../hooks/useMangaMutations';
import { useManagedManga } from '../hooks/useMyManga';
import MangaDetailsManager from './MangaDetailsManager';

jest.mock('next/navigation', () => ({ useRouter: jest.fn() }));
jest.mock('../../permission/hooks/usePermissions');
jest.mock('../../dashboard/hooks/useMangaStatuses');
jest.mock('../../comictype/hooks/useComictypes');
jest.mock('../hooks/useMyManga');
jest.mock('../hooks/useMangaMutations');
jest.mock('../../../hooks/globalState.hook', () => ({
  useAppSelector: () => ({ id: 'user-1' }),
}));
jest.mock('./MangaChaptersSection', () => ({
  __esModule: true,
  default: ({ mangaId }: { mangaId: string }) => <div>فصول {mangaId}</div>,
}));
jest.mock('./MangaFormDialog', () => ({
  __esModule: true,
  default: ({ onClose }: { onClose: () => void }) => (
    <div role="dialog" aria-label="نموذج المانجا">
      <button onClick={onClose}>إغلاق النموذج</button>
    </div>
  ),
}));

const managed = useManagedManga as jest.Mock;
const permissions = usePermissions as jest.Mock;
const statuses = useMangaStatuses as jest.Mock;
const types = useComictypes as jest.Mock;
const mutations = useMangaMutations as jest.Mock;
const router = useRouter as jest.Mock;

const replace = jest.fn();
const removeMutate = jest.fn();
const refetch = jest.fn();

const setup = ({
  perms = [] as string[],
  manga = makeManga({
    id: 'm1',
    name: 'One Piece',
    userId: 'user-1',
  }) as ReturnType<typeof makeManga> | null,
  state = {},
} = {}) => {
  permissions.mockReturnValue({ permissions: new Set(perms) });
  statuses.mockReturnValue({ data: [] });
  types.mockReturnValue({ data: [] });
  router.mockReturnValue({ replace });
  mutations.mockReturnValue({
    remove: { mutate: removeMutate, isPending: false },
  });
  managed.mockReturnValue({
    data: manga ?? undefined,
    isLoading: false,
    isError: false,
    refetch,
    ...state,
  });
  return render(<MangaDetailsManager mangaId="m1" />);
};

describe('MangaDetailsManager', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    removeMutate.mockReset();
  });

  it('shows the manga and its chapters, and a way back to the list', () => {
    setup();

    expect(
      screen.getAllByRole('heading', { name: 'One Piece' }).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText('فصول m1')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /العودة إلى المانجا/ }),
    ).toHaveAttribute('href', '/dashboard/manga');
  });

  it('shows a loading state and requests no chapters yet', () => {
    setup({ manga: null, state: { isLoading: true } });

    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/فصول/)).toBeNull();
  });

  it('explains a refusal and shows no manga and no chapters', async () => {
    setup({ manga: null, state: { isError: true } });

    expect(
      screen.getByText('قد لا تملك صلاحية إدارة هذه المانجا'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/فصول/)).toBeNull();

    await userEvent.click(
      screen.getByRole('button', { name: 'إعادة المحاولة' }),
    );
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('offers no action without a permission', () => {
    setup();

    expect(screen.queryByRole('button', { name: 'تعديل المانجا' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'حذف المانجا' })).toBeNull();
  });

  it('judges edit and delete separately for an own manga', () => {
    setup({ perms: ['edit_manga'] });

    expect(
      screen.getByRole('button', { name: 'تعديل المانجا' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'حذف المانجا' })).toBeNull();
  });

  it("does not let own-permissions act on someone else's manga", () => {
    setup({
      perms: ['edit_manga', 'delete_manga'],
      manga: makeManga({ id: 'm1', userId: 'user-2' }),
    });

    expect(screen.queryByRole('button', { name: 'تعديل المانجا' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'حذف المانجا' })).toBeNull();
  });

  it("lets an any-permission act on someone else's manga", () => {
    setup({
      perms: ['edit_any_manga', 'delete_any_manga'],
      manga: makeManga({ id: 'm1', userId: 'user-2' }),
    });

    expect(
      screen.getByRole('button', { name: 'تعديل المانجا' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'حذف المانجا' }),
    ).toBeInTheDocument();
  });

  it('opens and closes the edit dialog', async () => {
    setup({ perms: ['edit_manga'] });

    await userEvent.click(
      screen.getByRole('button', { name: 'تعديل المانجا' }),
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await userEvent.click(screen.getByText('إغلاق النموذج'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('deletes only after confirming, then leaves for the list', async () => {
    removeMutate.mockImplementation((_id, { onSuccess }) => onSuccess());
    setup({ perms: ['delete_manga'] });

    await userEvent.click(screen.getByRole('button', { name: 'حذف المانجا' }));
    expect(removeMutate).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'حذف' }));
    expect(removeMutate).toHaveBeenCalledWith('m1', expect.any(Object));
    expect(replace).toHaveBeenCalledWith('/dashboard/manga');
  });

  it('stays on the page when the deletion fails', async () => {
    setup({ perms: ['delete_manga'] });

    await userEvent.click(screen.getByRole('button', { name: 'حذف المانجا' }));
    await userEvent.click(screen.getByRole('button', { name: 'حذف' }));

    expect(removeMutate).toHaveBeenCalledTimes(1);
    expect(replace).not.toHaveBeenCalled();
  });
});
