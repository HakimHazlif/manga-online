import {
  chapterPageOf,
  makeManagedChapter,
} from '@/__test__/utils/dashboardManga';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useChapterMutations } from '../hooks/useChapterMutations';
import { ManagedChapter } from '../types/chapterManagement';
import ChapterManagementPanel, {
  ChapterListQuery,
} from './ChapterManagementPanel';

jest.mock('../../permission/hooks/usePermissions');
jest.mock('../hooks/useChapterMutations', () => ({
  useChapterMutations: jest.fn(),
}));
jest.mock('../../../hooks/globalState.hook', () => ({
  useAppSelector: () => ({ id: 'user-1' }),
}));
jest.mock('./ChapterListControls', () => ({
  __esModule: true,
  default: ({ fields }: { fields: string[] }) => (
    <div role="search" aria-label="عناصر التحكم">
      {fields.join(',')}
    </div>
  ),
}));
jest.mock('./ChapterFormDialog', () => ({
  __esModule: true,
  default: ({
    chapter,
    onClose,
  }: {
    chapter?: ManagedChapter;
    onClose: () => void;
  }) => (
    <div role="dialog" aria-label="نموذج الفصل">
      <span>{chapter ? `تعديل ${chapter.id}` : 'إضافة جديدة'}</span>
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

const permissions = usePermissions as jest.Mock;
const mutations = useChapterMutations as jest.Mock;
const removeMutate = jest.fn();
const refetch = jest.fn();

const MINE = makeManagedChapter({
  id: 'c-mine',
  number: '1',
  userId: 'user-1',
});
const OTHERS = makeManagedChapter({
  id: 'c-other',
  number: '2',
  userId: 'user-2',
});

const setup = ({
  perms = [] as string[],
  query = {},
  allowCreate = false,
}: {
  perms?: string[];
  query?: Partial<ChapterListQuery>;
  allowCreate?: boolean;
} = {}) => {
  permissions.mockReturnValue({ permissions: new Set(perms) });
  mutations.mockReturnValue({
    remove: { mutate: removeMutate, isPending: false },
  });
  return render(
    <ChapterManagementPanel
      title="الفصول"
      description="وصف"
      fields={['number', 'mine']}
      allowCreate={allowCreate}
      query={{
        data: chapterPageOf([MINE, OTHERS]),
        isLoading: false,
        isError: false,
        refetch,
        ...query,
      }}
    />,
  );
};

describe('ChapterManagementPanel: per-chapter permissions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    removeMutate.mockReset();
  });

  it('shows every chapter, but no action without a permission', () => {
    setup();

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /تعديل/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /حذف/ })).toBeNull();
  });

  it('lets an own-permission user act on their own chapter only', () => {
    setup({ perms: ['edit_chapter', 'delete_chapter'] });

    expect(screen.getAllByRole('button', { name: /تعديل/ })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /حذف/ })).toHaveLength(1);
    expect(
      screen.getByRole('button', { name: 'تعديل الفصل 1 من One Piece' }),
    ).toBeInTheDocument();
  });

  it('judges edit and delete independently', () => {
    setup({ perms: ['edit_any_chapter', 'delete_chapter'] });

    // Edit on both, delete on the own chapter only.
    expect(screen.getAllByRole('button', { name: /تعديل/ })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: /حذف/ })).toHaveLength(1);
    expect(
      screen.getByRole('button', { name: 'حذف الفصل 1 من One Piece' }),
    ).toBeInTheDocument();
  });

  it('lets an "any" user act on every chapter', () => {
    setup({ perms: ['delete_any_chapter'] });

    expect(screen.getAllByRole('button', { name: /حذف/ })).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /تعديل/ })).toBeNull();
  });

  it('does not take an own-permission as an any-permission', () => {
    setup({ perms: ['edit_chapter'] });

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(
      screen.queryByRole('button', { name: 'تعديل الفصل 2 من One Piece' }),
    ).toBeNull();
  });
});

describe('ChapterManagementPanel: states and dialogs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    removeMutate.mockReset();
  });

  it('keeps the controls visible while loading and on error', () => {
    const { unmount } = setup({ query: { data: undefined, isLoading: true } });
    expect(screen.getByRole('search')).toHaveTextContent('number,mine');
    unmount();

    setup({ query: { data: undefined, isError: true } });
    expect(screen.getByRole('search')).toBeInTheDocument();
    expect(screen.getByText('تعذر تحميل البيانات')).toBeInTheDocument();
  });

  it('retries through the query', async () => {
    setup({ query: { data: undefined, isError: true } });

    await userEvent.click(
      screen.getByRole('button', { name: 'إعادة المحاولة' }),
    );
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('shows an empty state when no chapter matches', () => {
    setup({ query: { data: chapterPageOf([]) } });

    expect(screen.getByText('لا توجد فصول مطابقة')).toBeInTheDocument();
    expect(screen.getByRole('search')).toBeInTheDocument();
  });

  it('shows the pagination only for more than one page', () => {
    const { unmount } = setup();
    expect(screen.queryByText(/عدد الصفحات/)).toBeNull();
    unmount();

    setup({ query: { data: chapterPageOf([MINE], 3) } });
    expect(screen.getByText('عدد الصفحات 3')).toBeInTheDocument();
  });

  it('opens the edit dialog with the chapter and closes it', async () => {
    setup({ perms: ['edit_any_chapter'] });

    await userEvent.click(
      screen.getByRole('button', { name: 'تعديل الفصل 2 من One Piece' }),
    );
    expect(screen.getByText('تعديل c-other')).toBeInTheDocument();

    await userEvent.click(screen.getByText('إغلاق النموذج'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('deletes the confirmed chapter and closes on success', async () => {
    removeMutate.mockImplementation((_id, { onSuccess }) => onSuccess());
    setup({ perms: ['delete_chapter'] });

    await userEvent.click(
      screen.getByRole('button', { name: 'حذف الفصل 1 من One Piece' }),
    );
    expect(removeMutate).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'حذف' }));
    expect(removeMutate).toHaveBeenCalledWith('c-mine', expect.any(Object));
    expect(screen.queryByText(/هل أنت متأكد/)).toBeNull();
  });

  it('offers creation only when allowed and permitted', () => {
    const { unmount } = setup({ perms: ['add_chapter'] });
    expect(screen.queryByRole('button', { name: /إضافة فصل/ })).toBeNull();
    unmount();

    const second = setup({ perms: ['add_chapter'], allowCreate: true });
    expect(
      screen.getByRole('button', { name: /إضافة فصل/ }),
    ).toBeInTheDocument();
    second.unmount();

    setup({ perms: [], allowCreate: true });
    expect(screen.queryByRole('button', { name: /إضافة فصل/ })).toBeNull();
  });
});
