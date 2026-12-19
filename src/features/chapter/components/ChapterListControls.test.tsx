import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useChapterListParams } from '../hooks/useChapterListParams';
import { parseChapterListParams } from '../utils/chapterListParams';
import ChapterListControls, {
  CHAPTERS_PAGE_FIELDS,
  MANGA_CHAPTERS_FIELDS,
} from './ChapterListControls';

jest.mock('../hooks/useChapterListParams', () => ({
  useChapterListParams: jest.fn(),
}));
jest.mock('../../permission/hooks/usePermissions');

const update = jest.fn();
const reset = jest.fn();

const setup = (
  fields = CHAPTERS_PAGE_FIELDS,
  perms: string[] = [],
  query = '',
) => {
  (usePermissions as jest.Mock).mockReturnValue({
    permissions: new Set(perms),
  });
  (useChapterListParams as jest.Mock).mockReturnValue({
    params: parseChapterListParams(new URLSearchParams(query)),
    activeCount: 0,
    update,
    reset,
  });

  return render(<ChapterListControls fields={fields} />);
};

describe('ChapterListControls: one component for two pages', () => {
  beforeEach(() => jest.clearAllMocks());

  it('always offers search and sorting', () => {
    setup([]);

    expect(screen.getByLabelText('بحث')).toBeInTheDocument();
    expect(screen.getByLabelText('ترتيب حسب')).toBeInTheDocument();
  });

  it('sorts by chapter number and by views', () => {
    setup();

    const sorts = Array.from(
      (screen.getByLabelText('ترتيب حسب') as HTMLSelectElement).options,
    ).map((option) => option.value);
    expect(sorts).toEqual(expect.arrayContaining(['number', 'views']));
  });

  describe('on /dashboard/chapters', () => {
    it('offers the number, the volume and the manga name, but not "mine"', () => {
      setup(CHAPTERS_PAGE_FIELDS);

      expect(screen.getByLabelText('رقم الفصل')).toBeInTheDocument();
      expect(screen.getByLabelText('المجلد (اختياري)')).toBeInTheDocument();
      expect(screen.getByLabelText('اسم المانجا')).toBeInTheDocument();
      expect(screen.queryByLabelText('صاحب الفصل')).not.toBeInTheDocument();
    });
  });

  describe("on a manga's page", () => {
    it('offers the number, the volume and "mine", but not the manga name', () => {
      setup(MANGA_CHAPTERS_FIELDS);

      expect(screen.getByLabelText('رقم الفصل')).toBeInTheDocument();
      expect(screen.getByLabelText('المجلد (اختياري)')).toBeInTheDocument();
      expect(screen.getByLabelText('صاحب الفصل')).toBeInTheDocument();
      expect(screen.queryByLabelText('اسم المانجا')).not.toBeInTheDocument();
    });

    it('offers mine, others and all', () => {
      setup(MANGA_CHAPTERS_FIELDS);

      expect(
        Array.from(
          (screen.getByLabelText('صاحب الفصل') as HTMLSelectElement).options,
        ).map((option) => [option.value, option.textContent]),
      ).toEqual([
        ['', 'الكل'],
        ['true', 'فصولي'],
        ['false', 'فصول الآخرين'],
      ]);
    });

    it('changes the mine filter', async () => {
      setup(MANGA_CHAPTERS_FIELDS);

      await userEvent.selectOptions(
        screen.getByLabelText('صاحب الفصل'),
        'true',
      );

      expect(update).toHaveBeenCalledWith({ mine: 'true' });
    });
  });

  describe('the creator filter follows the permission, on both pages', () => {
    it.each([[CHAPTERS_PAGE_FIELDS], [MANGA_CHAPTERS_FIELDS]])(
      'is hidden without an "any" permission (%j)',
      (fields) => {
        setup(fields, ['edit_chapter', 'delete_chapter', 'add_chapter']);

        expect(screen.queryByLabelText('المستخدم')).not.toBeInTheDocument();
      },
    );

    it.each([
      [CHAPTERS_PAGE_FIELDS, 'edit_any_chapter'],
      [CHAPTERS_PAGE_FIELDS, 'delete_any_chapter'],
      [MANGA_CHAPTERS_FIELDS, 'edit_any_chapter'],
      [MANGA_CHAPTERS_FIELDS, 'delete_any_chapter'],
    ])('is shown on %j with %s', (fields, permission) => {
      setup(fields, [permission]);

      expect(screen.getByLabelText('المستخدم')).toBeInTheDocument();
    });

    it('is not unlocked by add_chapter_to_any_manga or manage_chapters', () => {
      setup(CHAPTERS_PAGE_FIELDS, [
        'add_chapter_to_any_manga',
        'manage_chapters',
      ]);

      expect(screen.queryByLabelText('المستخدم')).not.toBeInTheDocument();
    });

    it('is disabled while "mine" already decides whose chapters are listed', () => {
      setup(MANGA_CHAPTERS_FIELDS, ['edit_any_chapter'], 'mine=true');

      expect(screen.getByLabelText('المستخدم')).toBeDisabled();
    });

    it('is enabled when "mine" is off', () => {
      setup(MANGA_CHAPTERS_FIELDS, ['edit_any_chapter']);

      expect(screen.getByLabelText('المستخدم')).toBeEnabled();
    });
  });

  describe('changing the list', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it.each([
      ['رقم الفصل', 'number', '12'],
      ['المجلد (اختياري)', 'volume', '2'],
      ['اسم المانجا', 'mangaName', 'one'],
      ['بحث', 'search', 'arc'],
    ])('%s is sent as %s', async (label, key, text) => {
      setup(CHAPTERS_PAGE_FIELDS);
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

      await user.type(screen.getByLabelText(label), text);
      act(() => jest.advanceTimersByTime(400));

      expect(update).toHaveBeenCalledWith({ [key]: text });
    });

    it('the chapter number can be filtered without touching the volume', async () => {
      setup(CHAPTERS_PAGE_FIELDS);
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

      await user.type(screen.getByLabelText('رقم الفصل'), '7');
      act(() => jest.advanceTimersByTime(400));

      expect(update).toHaveBeenCalledTimes(1);
      expect(update).toHaveBeenCalledWith({ number: '7' });
    });

    it('the creator is sent as username', async () => {
      setup(CHAPTERS_PAGE_FIELDS, ['delete_any_chapter']);
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

      await user.type(screen.getByLabelText('المستخدم'), 'ali');
      act(() => jest.advanceTimersByTime(400));

      expect(update).toHaveBeenCalledWith({ username: 'ali' });
    });
  });
});
