import {
  makeManagedChapter,
  makePage,
} from '@/__test__/utils/chapterDashboard';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MyChaptersManager from './MyChaptersManager';

const mockSearchParams = new URLSearchParams();
const mockUseMyChapters = jest.fn();
const mockUsePermissions = jest.fn();
const mockRemoveMutate = jest.fn();
let mockRemoveState = { isPending: false };

// TODO: fix this TypeError: (0 , _navigation.usePathname) is not a function
jest.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
}));
jest.mock('@/hooks/globalState.hook', () => ({
  useAppSelector: (selector: (s: unknown) => unknown) => selector({}),
}));
jest.mock('@/store/slices/user.slice', () => ({
  user: () => ({ id: 'user-1' }),
}));
jest.mock('@/features/permission/hooks/usePermissions', () => ({
  usePermissions: () => mockUsePermissions(),
}));
jest.mock('../hooks/useMyChapters', () => ({
  useMyChapters: (page: number) => mockUseMyChapters(page),
}));
jest.mock('../hooks/useChapterMutations', () => ({
  useChapterMutations: () => ({
    remove: { mutate: mockRemoveMutate, ...mockRemoveState },
  }),
}));
jest.mock('./ChapterFormDialog', () => ({
  __esModule: true,
  default: (props: {
    chapter?: { id: string };
    canAddToAnyManga: boolean;
    onClose: () => void;
  }) => (
    <div role="dialog" aria-label="form-dialog">
      <span data-testid="mode">{props.chapter ? 'edit' : 'create'}</span>
      <span data-testid="chapter-id">{props.chapter?.id ?? ''}</span>
      <span data-testid="any-manga">{String(props.canAddToAnyManga)}</span>
      <button onClick={props.onClose}>close-form</button>
    </div>
  ),
}));
jest.mock('@/components/ui/Pagination', () => ({
  __esModule: true,
  default: ({ totalPages }: { totalPages: number }) => (
    <div data-testid="pagination">{totalPages}</div>
  ),
}));

const own = makeManagedChapter({ id: 'own', number: '1', userId: 'user-1' });
const others = makeManagedChapter({
  id: 'others',
  number: '2',
  userId: 'user-2',
});

const setup = ({
  permissions = [] as string[],
  chapters = [own, others],
  pages = 1,
  query = { data: makePage(chapters, pages) } as Record<string, unknown>,
} = {}) => {
  mockUsePermissions.mockReturnValue({ permissions: new Set(permissions) });
  mockUseMyChapters.mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
    ...query,
  });
  return render(<MyChaptersManager />);
};

const row = (number: string) =>
  screen.getByText(number, { selector: 'li *' }).closest('li')!;
const editBtn = (n: string) =>
  screen.queryByRole('button', { name: new RegExp(`تعديل الفصل ${n} `) });
const deleteBtn = (n: string) =>
  screen.queryByRole('button', { name: new RegExp(`حذف الفصل ${n} `) });

beforeEach(() => {
  mockSearchParams.delete('page');
  mockRemoveState = { isPending: false };
});

describe('MyChaptersManager', () => {
  describe('controlled access', () => {
    it('presents a plain author as the owner of only their chapters', () => {
      setup({ permissions: ['add_chapter', 'edit_chapter', 'delete_chapter'] });

      expect(
        screen.getByRole('heading', { name: 'فصولي' }),
      ).toBeInTheDocument();
      expect(
        screen.getByText('الفصول التي أضفتها إلى الموقع'),
      ).toBeInTheDocument();
    });

    it.each([
      'add_chapter_to_any_manga',
      'edit_any_chapter',
      'delete_any_chapter',
    ])('presents the all-chapters view with %s', (permission) => {
      setup({ permissions: [permission] });

      expect(
        screen.getByRole('heading', { name: 'الفصول' }),
      ).toBeInTheDocument();
      expect(screen.getByText('جميع فصول الموقع')).toBeInTheDocument();
    });

    it('does not treat the own-scope permissions as all-chapters access', () => {
      setup({ permissions: ['add_chapter', 'edit_chapter', 'delete_chapter'] });

      expect(screen.queryByText('جميع فصول الموقع')).toBeNull();
    });

    it('offers adding with add_chapter', () => {
      setup({ permissions: ['add_chapter'] });

      expect(
        screen.getByRole('button', { name: 'إضافة فصل' }),
      ).toBeInTheDocument();
    });

    it('offers adding with add_chapter_to_any_manga', () => {
      setup({ permissions: ['add_chapter_to_any_manga'] });

      expect(
        screen.getByRole('button', { name: 'إضافة فصل' }),
      ).toBeInTheDocument();
    });

    it.each([
      'edit_chapter',
      'delete_chapter',
      'edit_any_chapter',
      'delete_any_chapter',
    ])('does not offer adding with only %s', (permission) => {
      setup({ permissions: [permission] });

      expect(screen.queryByRole('button', { name: 'إضافة فصل' })).toBeNull();
    });

    it('shows no actions to a user without permissions', () => {
      setup({ permissions: [] });

      expect(screen.getAllByRole('listitem')).toHaveLength(2);
      expect(screen.queryAllByRole('button')).toHaveLength(0);
    });

    it('lets an owner edit and delete only their own chapter', () => {
      setup({ permissions: ['edit_chapter', 'delete_chapter'] });

      expect(editBtn('1')).toBeInTheDocument();
      expect(deleteBtn('1')).toBeInTheDocument();
      expect(editBtn('2')).toBeNull();
      expect(deleteBtn('2')).toBeNull();
    });

    it('keeps edit and delete independent for owners', () => {
      setup({ permissions: ['edit_chapter'] });

      expect(editBtn('1')).toBeInTheDocument();
      expect(deleteBtn('1')).toBeNull();
    });

    it('lets edit_any_chapter edit every chapter but delete none', () => {
      setup({ permissions: ['edit_any_chapter'] });

      expect(editBtn('1')).toBeInTheDocument();
      expect(editBtn('2')).toBeInTheDocument();
      expect(deleteBtn('1')).toBeNull();
      expect(deleteBtn('2')).toBeNull();
    });

    it('lets delete_any_chapter delete every chapter but edit none', () => {
      setup({ permissions: ['delete_any_chapter'] });

      expect(deleteBtn('1')).toBeInTheDocument();
      expect(deleteBtn('2')).toBeInTheDocument();
      expect(editBtn('1')).toBeNull();
      expect(editBtn('2')).toBeNull();
    });

    it('never lets add_chapter_to_any_manga alone edit or delete', () => {
      setup({ permissions: ['add_chapter_to_any_manga'] });

      expect(screen.queryByRole('button', { name: /تعديل|حذف/ })).toBeNull();
    });

    it('tells the form whether the user may add to any manga', async () => {
      setup({ permissions: ['add_chapter_to_any_manga'] });

      await userEvent.click(screen.getByRole('button', { name: 'إضافة فصل' }));

      expect(screen.getByTestId('any-manga')).toHaveTextContent('true');
    });

    it('tells the form an author may only add to their own manga', async () => {
      setup({ permissions: ['add_chapter'] });

      await userEvent.click(screen.getByRole('button', { name: 'إضافة فصل' }));

      expect(screen.getByTestId('any-manga')).toHaveTextContent('false');
    });
  });

  describe('representing data', () => {
    it('requests the page from the url, defaulting to the first', () => {
      setup();
      expect(mockUseMyChapters).toHaveBeenLastCalledWith(1);
    });

    it('requests the page given in the url', () => {
      mockSearchParams.set('page', '3');
      setup();
      expect(mockUseMyChapters).toHaveBeenLastCalledWith(3);
    });

    it('falls back to the first page for an invalid page param', () => {
      mockSearchParams.set('page', 'abc');
      setup();
      expect(mockUseMyChapters).toHaveBeenLastCalledWith(1);
    });

    it('renders a row for every chapter', () => {
      setup();

      expect(within(row('1')).getByText('ون بيس')).toBeInTheDocument();
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    it('shows the loading state instead of rows', () => {
      setup({ query: { isLoading: true } });

      expect(
        screen.getByRole('status', { name: 'جار التحميل' }),
      ).toBeInTheDocument();
      expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    });

    it('shows an error with retry that refetches', async () => {
      const refetch = jest.fn();
      setup({ query: { isError: true, refetch } });

      expect(screen.getByRole('alert')).toHaveTextContent(
        'تعذر تحميل البيانات',
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'إعادة المحاولة' }),
      );

      expect(refetch).toHaveBeenCalledTimes(1);
    });

    it('shows the empty state when there are no chapters', () => {
      setup({ chapters: [] });

      expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
    });

    it('shows the empty state while data is not yet available', () => {
      setup({ query: { data: undefined } });

      expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
    });

    it('still offers adding when the list is empty', () => {
      setup({ permissions: ['add_chapter'], chapters: [] });

      expect(
        screen.getByRole('button', { name: 'إضافة فصل' }),
      ).toBeInTheDocument();
    });

    it('hides pagination for a single page', () => {
      setup({ pages: 1 });

      expect(screen.queryByTestId('pagination')).toBeNull();
    });

    it('shows pagination with the page count when there are several pages', () => {
      setup({ pages: 4 });

      expect(
        screen.getByRole('navigation', { name: 'صفحات الفصول' }),
      ).toBeInTheDocument();
      expect(screen.getByTestId('pagination')).toHaveTextContent('4');
    });
  });

  describe('dialogs', () => {
    it('opens and closes the create form', async () => {
      setup({ permissions: ['add_chapter'] });

      await userEvent.click(screen.getByRole('button', { name: 'إضافة فصل' }));
      expect(screen.getByTestId('mode')).toHaveTextContent('create');

      await userEvent.click(screen.getByRole('button', { name: 'close-form' }));
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('opens the edit form for the chosen chapter only', async () => {
      setup({ permissions: ['edit_any_chapter'] });

      await userEvent.click(editBtn('2')!);

      expect(screen.getByTestId('mode')).toHaveTextContent('edit');
      expect(screen.getByTestId('chapter-id')).toHaveTextContent('others');
    });

    it('opens no dialog until something is chosen', () => {
      setup({ permissions: ['edit_any_chapter', 'add_chapter'] });

      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  describe('deleting', () => {
    const openDelete = async (number = '1') => {
      await userEvent.click(deleteBtn(number)!);
    };

    it('asks for confirmation naming the chapter and its manga', async () => {
      setup({ permissions: ['delete_chapter'] });

      await openDelete();

      expect(
        screen.getByText(/هل أنت متأكد من رغبتك في حذف الفصل 1 من "ون بيس"/),
      ).toBeInTheDocument();
      expect(mockRemoveMutate).not.toHaveBeenCalled();
    });

    it('deletes nothing when cancelled', async () => {
      setup({ permissions: ['delete_chapter'] });
      await openDelete();

      await userEvent.click(screen.getByRole('button', { name: 'إلغاء' }));

      expect(mockRemoveMutate).not.toHaveBeenCalled();
      expect(screen.queryByText(/هل أنت متأكد/)).toBeNull();
    });

    it('deletes the confirmed chapter by id', async () => {
      setup({ permissions: ['delete_any_chapter'] });
      await openDelete('2');

      await userEvent.click(screen.getByRole('button', { name: 'حذف' }));

      expect(mockRemoveMutate).toHaveBeenCalledTimes(1);
      expect(mockRemoveMutate).toHaveBeenCalledWith(
        'others',
        expect.objectContaining({ onSuccess: expect.any(Function) }),
      );
    });

    it('keeps the confirmation open until the delete succeeds', async () => {
      setup({ permissions: ['delete_chapter'] });
      await openDelete();

      await userEvent.click(screen.getByRole('button', { name: 'حذف' }));

      expect(screen.getByText(/هل أنت متأكد/)).toBeInTheDocument();
    });

    it('closes the confirmation after a successful delete', async () => {
      setup({ permissions: ['delete_chapter'] });
      await openDelete();
      await userEvent.click(screen.getByRole('button', { name: 'حذف' }));

      act(() => mockRemoveMutate.mock.calls[0][1].onSuccess());

      expect(screen.queryByText(/هل أنت متأكد/)).toBeNull();
    });

    it('shows a spinner instead of the label while deleting', async () => {
      mockRemoveState = { isPending: true };
      setup({ permissions: ['delete_chapter'] });
      await openDelete();

      expect(screen.queryByRole('button', { name: 'حذف' })).toBeNull();
    });
  });
});
