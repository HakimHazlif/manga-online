import { makeManga, pageOf } from '@/__test__/utils/dashboardManga';
import { useMangaStatuses } from '@/features/dashboard/hooks/useMangaStatuses';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSearchParams } from 'next/navigation';
import { useMangaListParams } from '../hooks/useMangaListParams';
import { parseMangaListParams } from '../utils/mangaListParams';
import { useMangaMutations } from '../hooks/useMangaMutations';
import { useMyManga } from '../hooks/useMyManga';
import { Manga } from '../types/manga';
import MyMangaManager from './MyMangaManager';

jest.mock('next/navigation', () => ({ useSearchParams: jest.fn() }));
jest.mock('../../permission/hooks/usePermissions');
jest.mock('../../dashboard/hooks/useMangaStatuses');
jest.mock('../hooks/useMyManga');
// The URL state has its own suites; here it is read from the mocked address.
jest.mock('../hooks/useMangaListParams', () => ({
  useMangaListParams: jest.fn(),
}));
jest.mock('./MangaListControls', () => ({
  __esModule: true,
  default: () => <div role="search" aria-label="عناصر التحكم" />,
}));
jest.mock('../../../hooks/globalState.hook', () => ({
  useAppSelector: () => ({ id: 'user-1' }),
}));
jest.mock('../hooks/useMangaMutations');
// The dialog has its own suite; here it only shows what it was opened with.
jest.mock('./MangaFormDialog', () => ({
  __esModule: true,
  default: ({ manga, onClose }: { manga?: Manga; onClose: () => void }) => (
    <div role="dialog" aria-label="نموذج المانجا">
      <span>{manga ? `تعديل ${manga.name}` : 'إضافة جديدة'}</span>
      <button onClick={onClose}>إغلاق النموذج</button>
    </div>
  ),
}));
jest.mock('../../../components/ui/Pagination', () => ({
  __esModule: true,
  default: ({ totalPages }: { totalPages: number }) => (
    <span>عدد الصفحات {totalPages}</span>
  ),
}));

const myManga = useMyManga as jest.Mock;
const permissions = usePermissions as jest.Mock;
const statuses = useMangaStatuses as jest.Mock;
const mutations = useMangaMutations as jest.Mock;
const searchParams = useSearchParams as jest.Mock;
const listParams = useMangaListParams as jest.Mock;

const refetch = jest.fn();
const removeMutate = jest.fn();

const MANGA = [
  makeManga({ id: 'm1', name: 'One Piece', statusId: 's1' }),
  makeManga({ id: 'm2', name: 'Naruto', statusId: 's2' }),
  makeManga({ id: 'm3', name: 'Bleach', statusId: 'unknown-status' }),
];

const ALL = ['add_manga', 'edit_manga', 'delete_manga'];

const setup = ({
  perms = ALL,
  list = pageOf(MANGA),
  state = {},
  removing = false,
  query = '',
}: {
  perms?: string[];
  list?: ReturnType<typeof pageOf> | undefined;
  state?: { isLoading?: boolean; isError?: boolean };
  removing?: boolean;
  query?: string;
} = {}) => {
  permissions.mockReturnValue({ permissions: new Set(perms) });
  statuses.mockReturnValue({
    data: [
      { id: 's1', label: 'مستمر' },
      { id: 's2', label: 'مكتمل' },
    ],
  });
  myManga.mockReturnValue({
    data: list,
    isLoading: false,
    isError: false,
    refetch,
    ...state,
  });
  mutations.mockReturnValue({
    remove: { mutate: removeMutate, isPending: removing },
  });
  searchParams.mockReturnValue(new URLSearchParams(query));
  listParams.mockReturnValue({
    params: parseMangaListParams(new URLSearchParams(query)),
  });

  return render(<MyMangaManager />);
};

describe('MyMangaManager: how the data is shown', () => {
  beforeEach(() => jest.clearAllMocks());

  it('lists the manga with their status labels', () => {
    setup();

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(within(items[0]).getByText('One Piece')).toBeInTheDocument();
    expect(within(items[0]).getByText('مستمر')).toBeInTheDocument();
    expect(within(items[1]).getByText('مكتمل')).toBeInTheDocument();
  });

  it('shows a manga whose status is unknown, just without a label', () => {
    setup();

    const bleach = screen.getAllByRole('listitem')[2];
    expect(within(bleach).getByText('Bleach')).toBeInTheDocument();
    expect(within(bleach).queryByText('مستمر')).not.toBeInTheDocument();
  });

  it('shows a loading state, and no list, while the manga load', () => {
    setup({ list: undefined, state: { isLoading: true } });

    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('shows an error with a retry that asks for the data again', async () => {
    setup({ list: undefined, state: { isError: true } });

    expect(screen.getByRole('alert')).toHaveTextContent('تعذر تحميل البيانات');
    await userEvent.click(
      screen.getByRole('button', { name: 'إعادة المحاولة' }),
    );

    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('says so when the user has no manga', () => {
    setup({ list: pageOf([]) });

    expect(screen.getByText('لا توجد مانجا مطابقة')).toBeInTheDocument();
  });

  describe('pages', () => {
    it('reads the first page when the address has no page', () => {
      setup();

      expect(myManga).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1 }),
      );
    });

    it('reads the page named in the address', () => {
      setup({ query: 'page=3' });

      expect(myManga).toHaveBeenCalledWith(
        expect.objectContaining({ page: 3 }),
      );
    });

    it.each(['abc', '0', ''])('falls back to page 1 for page="%s"', (page) => {
      setup({ query: `page=${page}` });

      expect(myManga).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1 }),
      );
    });

    it('shows the page navigation only when there is more than one page', () => {
      setup({ list: pageOf(MANGA, 5) });

      expect(
        screen.getByRole('navigation', { name: 'صفحات المانجا' }),
      ).toBeInTheDocument();
      expect(screen.getByText('عدد الصفحات 5')).toBeInTheDocument();
    });

    it('hides the page navigation for a single page', () => {
      setup({ list: pageOf(MANGA, 1) });

      expect(
        screen.queryByRole('navigation', { name: 'صفحات المانجا' }),
      ).not.toBeInTheDocument();
    });
  });
});

describe('MyMangaManager: what each permission allows', () => {
  beforeEach(() => jest.clearAllMocks());

  const addButton = () => screen.queryByRole('button', { name: 'إضافة مانجا' });
  const editButtons = () => screen.queryAllByRole('button', { name: /^تعديل/ });
  const deleteButtons = () => screen.queryAllByRole('button', { name: /^حذف/ });

  it('shows every control to a user who holds every permission', () => {
    setup();

    expect(addButton()).toBeInTheDocument();
    expect(editButtons()).toHaveLength(3);
    expect(deleteButtons()).toHaveLength(3);
  });

  it('shows no control, but still the list, to a user who holds none', () => {
    setup({ perms: [] });

    expect(addButton()).not.toBeInTheDocument();
    expect(editButtons()).toHaveLength(0);
    expect(deleteButtons()).toHaveLength(0);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('shows the add button only with add_manga', () => {
    setup({ perms: ['edit_manga', 'delete_manga'] });

    expect(addButton()).not.toBeInTheDocument();
    expect(editButtons()).toHaveLength(3);
  });

  it.each([['edit_manga'], ['edit_any_manga']])(
    'shows the edit buttons, and nothing else, with %s',
    (permission) => {
      setup({ perms: [permission] });

      expect(editButtons()).toHaveLength(3);
      expect(deleteButtons()).toHaveLength(0);
      expect(addButton()).not.toBeInTheDocument();
    },
  );

  it.each([['delete_manga'], ['delete_any_manga']])(
    'shows the delete buttons, and nothing else, with %s',
    (permission) => {
      setup({ perms: [permission] });

      expect(deleteButtons()).toHaveLength(3);
      expect(editButtons()).toHaveLength(0);
      expect(addButton()).not.toBeInTheDocument();
    },
  );

  it('does not treat manage_hot_manga or manage_manga as a right to edit or delete', () => {
    setup({ perms: ['manage_hot_manga', 'manage_manga'] });

    expect(editButtons()).toHaveLength(0);
    expect(deleteButtons()).toHaveLength(0);
    expect(addButton()).not.toBeInTheDocument();
  });

  it('shows the add button even when the user has no manga yet', () => {
    setup({ list: pageOf([]) });

    expect(addButton()).toBeInTheDocument();
  });
});

describe('MyMangaManager: dialogs', () => {
  beforeEach(() => jest.clearAllMocks());

  it('opens no dialog at first', () => {
    setup();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the form empty to add a manga, and closes it', async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole('button', { name: 'إضافة مانجا' }));
    expect(screen.getByText('إضافة جديدة')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'إغلاق النموذج' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the form with the manga whose edit button was pressed', async () => {
    setup();

    await userEvent.click(screen.getByRole('button', { name: 'تعديل Naruto' }));

    expect(screen.getByText('تعديل Naruto')).toBeInTheDocument();
  });

  it('asks for confirmation naming the manga before deleting', async () => {
    setup();

    await userEvent.click(screen.getByRole('button', { name: 'حذف Bleach' }));

    expect(
      screen.getByText(/هل أنت متأكد من رغبتك في حذف "Bleach"/),
    ).toBeInTheDocument();
    expect(removeMutate).not.toHaveBeenCalled();
  });

  it('deletes nothing when the confirmation is cancelled', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'حذف Bleach' }));

    await user.click(screen.getByRole('button', { name: 'إلغاء' }));

    expect(removeMutate).not.toHaveBeenCalled();
    expect(screen.queryByText(/هل أنت متأكد/)).not.toBeInTheDocument();
  });
});

describe('MyMangaManager: deleting a manga (before, while, after)', () => {
  beforeEach(() => jest.clearAllMocks());

  const openDelete = async (name: string) => {
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: `حذف ${name}` }));
    return user;
  };

  it('before: the confirmation shows the delete button and no spinner', async () => {
    setup();
    await openDelete('One Piece');

    expect(screen.getByRole('button', { name: 'حذف' })).toBeInTheDocument();
    expect(
      screen.queryByRole('status', { name: 'loading' }),
    ).not.toBeInTheDocument();
  });

  it('on confirm: deletes the chosen manga, and only that one', async () => {
    setup();
    const user = await openDelete('Naruto');

    await user.click(screen.getByRole('button', { name: 'حذف' }));

    expect(removeMutate).toHaveBeenCalledTimes(1);
    expect(removeMutate).toHaveBeenCalledWith('m2', expect.any(Object));
  });

  it('while: shows a spinner in place of the button label', async () => {
    setup({ removing: true });
    await openDelete('Naruto');

    expect(screen.getByRole('status', { name: 'loading' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'حذف' }),
    ).not.toBeInTheDocument();
  });

  it('after success: closes the confirmation', async () => {
    setup();
    const user = await openDelete('Naruto');
    await user.click(screen.getByRole('button', { name: 'حذف' }));
    const { onSuccess } = removeMutate.mock.calls[0][1] as {
      onSuccess: () => void;
    };

    act(() => onSuccess());

    expect(screen.queryByText(/هل أنت متأكد/)).not.toBeInTheDocument();
  });

  it('after failure: keeps the confirmation open so the user can retry or cancel', async () => {
    setup();
    const user = await openDelete('Naruto');

    await user.click(screen.getByRole('button', { name: 'حذف' }));
    // The mutation hook reports the error itself; onSuccess is never called.

    expect(screen.getByText(/هل أنت متأكد/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'إلغاء' })).toBeInTheDocument();
  });
});
