import { useComictypes } from '@/features/comictype/hooks/useComictypes';
import { useMangaStatuses } from '@/features/dashboard/hooks/useMangaStatuses';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useMangaListParams } from '../hooks/useMangaListParams';
import { parseMangaListParams } from '../utils/mangaListParams';
import MangaListControls from './MangaListControls';

jest.mock('../hooks/useMangaListParams', () => ({
  useMangaListParams: jest.fn(),
}));
jest.mock('../../permission/hooks/usePermissions');
jest.mock('../../dashboard/hooks/useMangaStatuses');
jest.mock('../../comictype/hooks/useComictypes');

const update = jest.fn();
const reset = jest.fn();

const setup = (perms: string[] = [], query = '', activeCount = 0) => {
  (usePermissions as jest.Mock).mockReturnValue({
    permissions: new Set(perms),
  });
  (useMangaStatuses as jest.Mock).mockReturnValue({
    data: [
      { id: 's1', label: 'مستمر' },
      { id: 's2', label: 'مكتمل' },
    ],
  });
  (useComictypes as jest.Mock).mockReturnValue({
    data: [{ id: 't1', label: 'مانجا' }],
  });
  (useMangaListParams as jest.Mock).mockReturnValue({
    params: parseMangaListParams(new URLSearchParams(query)),
    activeCount,
    update,
    reset,
  });

  return render(<MangaListControls />);
};

describe('MangaListControls: what it offers', () => {
  beforeEach(() => jest.clearAllMocks());

  it('offers search, status, type, author, artist and sorting', () => {
    setup();

    expect(screen.getByLabelText('بحث')).toBeInTheDocument();
    expect(screen.getByLabelText('الحالة')).toBeInTheDocument();
    expect(screen.getByLabelText('النوع')).toBeInTheDocument();
    expect(screen.getByLabelText('المؤلف')).toBeInTheDocument();
    expect(screen.getByLabelText('الرسام')).toBeInTheDocument();
    expect(screen.getByLabelText('ترتيب حسب')).toBeInTheDocument();
  });

  it('sorts by views and by release date', () => {
    setup();

    const sorts = Array.from(
      (screen.getByLabelText('ترتيب حسب') as HTMLSelectElement).options,
    ).map((option) => option.value);
    expect(sorts).toEqual(expect.arrayContaining(['views', 'releaseDate']));
  });

  it('lists the statuses and the types the backend knows', () => {
    setup();

    expect(screen.getByRole('option', { name: 'مستمر' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'مانجا' })).toBeInTheDocument();
  });

  it('shows the values of the address', () => {
    setup([], 'author=Oda&sortBy=views');

    expect(screen.getByLabelText('المؤلف')).toHaveValue('Oda');
    expect(screen.getByLabelText('ترتيب حسب')).toHaveValue('views');
  });
});

describe('MangaListControls: the creator filter', () => {
  beforeEach(() => jest.clearAllMocks());

  it.each([[[]], [['edit_manga', 'delete_manga', 'add_manga']]])(
    'is hidden for %j, which cannot manage manga of others',
    (perms) => {
      setup(perms);

      expect(screen.queryByLabelText('المستخدم')).not.toBeInTheDocument();
    },
  );

  it.each(['edit_any_manga', 'delete_any_manga'])(
    'is shown with %s',
    (permission) => {
      setup([permission]);

      expect(screen.getByLabelText('المستخدم')).toBeInTheDocument();
    },
  );

  it('is not unlocked by manage_manga or manage_hot_manga', () => {
    setup(['manage_manga', 'manage_hot_manga']);

    expect(screen.queryByLabelText('المستخدم')).not.toBeInTheDocument();
  });
});

describe('MangaListControls: changing the list', () => {
  beforeEach(() => jest.clearAllMocks());

  it('changes the status', async () => {
    setup();

    await userEvent.selectOptions(screen.getByLabelText('الحالة'), 's2');

    expect(update).toHaveBeenCalledWith({ statusId: 's2' });
  });

  it('changes the type', async () => {
    setup();

    await userEvent.selectOptions(screen.getByLabelText('النوع'), 't1');

    expect(update).toHaveBeenCalledWith({ typeId: 't1' });
  });

  it('changes the sort field and the direction', async () => {
    setup();

    await userEvent.selectOptions(screen.getByLabelText('ترتيب حسب'), 'views');
    await userEvent.click(screen.getByRole('button', { name: 'ترتيب تنازلي' }));

    expect(update).toHaveBeenNthCalledWith(1, {
      sortBy: 'views',
      sortOrder: 'DESC',
    });
    expect(update).toHaveBeenNthCalledWith(2, {
      sortBy: 'createdAt',
      sortOrder: 'ASC',
    });
  });

  describe('text fields', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it.each([
      ['بحث', 'search'],
      ['المؤلف', 'author'],
      ['الرسام', 'artist'],
    ])('%s is sent as %s once typing pauses', async (label, key) => {
      setup();
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

      await user.type(screen.getByLabelText(label), 'xy');
      act(() => jest.advanceTimersByTime(400));

      expect(update).toHaveBeenCalledWith({ [key]: 'xy' });
    });

    it('the creator is sent as username', async () => {
      setup(['edit_any_manga']);
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

      await user.type(screen.getByLabelText('المستخدم'), 'ali');
      act(() => jest.advanceTimersByTime(400));

      expect(update).toHaveBeenCalledWith({ username: 'ali' });
    });
  });

  it('resets through the reset button when a filter is on', async () => {
    setup([], 'author=Oda', 1);

    await userEvent.click(
      screen.getByRole('button', { name: 'إعادة التعيين' }),
    );

    expect(reset).toHaveBeenCalledTimes(1);
  });
});
