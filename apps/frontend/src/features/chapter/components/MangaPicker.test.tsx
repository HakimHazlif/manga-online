import { makePage } from '@/__test__/utils/chapterDashboard';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Formik, FormikProps } from 'formik';
import { ChapterFormData } from '../schema/chapter.schema';
import MangaPicker from './MangaPicker';

const mockSearch = jest.fn();

jest.mock('@/hooks/globalState.hook', () => ({
  useAppSelector: (selector: (s: unknown) => unknown) => selector({}),
}));
jest.mock('@/store/slices/user.slice', () => ({
  user: () => ({ id: 'user-1' }),
}));
// Debouncing has its own suite; here the query applies immediately.
jest.mock('@/hooks/useDebouncedValue', () => ({
  useDebouncedValue: (value: string) => value,
}));
jest.mock('@/features/manga/hooks/useMangaSearchResults', () => ({
  useMangaSearchResults: (query: string) => mockSearch(query),
}));

const manga = (id: string, name: string, userId: string) => ({
  id,
  name,
  userId,
});

const mine = manga('m1', 'ون بيس', 'user-1');
const theirs = manga('m2', 'ناروتو', 'user-2');

let formik: FormikProps<ChapterFormData>;

const setup = ({
  canAddToAnyManga = false,
  result = {} as Record<string, unknown>,
  initialTouched = false,
} = {}) => {
  mockSearch.mockReturnValue({
    data: undefined,
    isFetching: false,
    isError: false,
    ...result,
  });

  render(
    <Formik<ChapterFormData>
      initialValues={{
        mangaId: '',
        number: '',
        slug: '',
        name: '',
        volume: '',
      }}
      validateOnMount
      validate={(values) => (values.mangaId ? {} : { mangaId: 'اختر المانجا' })}
      initialTouched={initialTouched ? { mangaId: true } : {}}
      onSubmit={jest.fn()}
    >
      {(props) => {
        formik = props;
        return <MangaPicker canAddToAnyManga={canAddToAnyManga} />;
      }}
    </Formik>,
  );
};

const searchBox = () => screen.getByRole('searchbox', { name: 'المانجا' });

describe('MangaPicker', () => {
  describe('before searching', () => {
    it('shows an empty search field and no results', () => {
      setup();

      expect(searchBox()).toHaveValue('');
      expect(screen.queryByRole('list')).toBeNull();
    });

    it('hints that an author searches only their own manga', () => {
      setup({ canAddToAnyManga: false });

      expect(searchBox()).toHaveAttribute(
        'placeholder',
        'ابحث في المانجا الخاصة بك',
      );
    });

    it('hints that a privileged user searches every manga', () => {
      setup({ canAddToAnyManga: true });

      expect(searchBox()).toHaveAttribute('placeholder', 'ابحث عن مانجا');
    });

    it('does not show results for a one-character query', async () => {
      setup({ result: { data: makePage([mine]) } });

      await userEvent.type(searchBox(), 'و');

      expect(screen.queryByRole('list')).toBeNull();
      expect(screen.queryByText('لا توجد نتائج')).toBeNull();
    });

    it('trims the query before searching', async () => {
      setup();

      await userEvent.type(searchBox(), '  ون ');

      expect(mockSearch).toHaveBeenLastCalledWith('ون');
    });
  });

  describe('controlled access to manga', () => {
    const data = makePage([mine, theirs]);

    it('lists only the user’s own manga for a plain author', async () => {
      setup({ result: { data } });

      await userEvent.type(searchBox(), 'ون');

      expect(
        screen.getByRole('button', { name: 'ون بيس' }),
      ).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'ناروتو' })).toBeNull();
    });

    it('lists every manga with add_chapter_to_any_manga', async () => {
      setup({ canAddToAnyManga: true, result: { data } });

      await userEvent.type(searchBox(), 'ون');

      expect(
        screen.getByRole('button', { name: 'ون بيس' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'ناروتو' }),
      ).toBeInTheDocument();
    });

    it('says nothing was found when all matches belong to others', async () => {
      setup({ result: { data: makePage([theirs]) } });

      await userEvent.type(searchBox(), 'نا');

      expect(screen.getByText('لا توجد نتائج')).toBeInTheDocument();
      expect(screen.queryByRole('list')).toBeNull();
    });
  });

  describe('while and after searching', () => {
    it('shows a searching message while nothing has arrived yet', async () => {
      setup({ result: { isFetching: true } });

      await userEvent.type(searchBox(), 'ون');

      expect(screen.getByText('جار البحث...')).toBeInTheDocument();
    });

    it('keeps showing results while a refined search is fetching', async () => {
      setup({ result: { isFetching: true, data: makePage([mine]) } });

      await userEvent.type(searchBox(), 'ون');

      expect(screen.queryByText('جار البحث...')).toBeNull();
      expect(
        screen.getByRole('button', { name: 'ون بيس' }),
      ).toBeInTheDocument();
    });

    it('shows an error when the search fails', async () => {
      setup({ result: { isError: true } });

      await userEvent.type(searchBox(), 'ون');

      expect(screen.getByText('تعذر البحث عن المانجا')).toBeInTheDocument();
    });

    it('shows no results for an empty response', async () => {
      setup({ result: { data: makePage([]) } });

      await userEvent.type(searchBox(), 'ون');

      expect(screen.getByText('لا توجد نتائج')).toBeInTheDocument();
    });

    it('links the search field to the results list', async () => {
      setup({ result: { data: makePage([mine]) } });

      await userEvent.type(searchBox(), 'ون');

      const list = screen.getByRole('list', { name: 'نتائج البحث' });
      expect(searchBox()).toHaveAttribute('aria-controls', list.id);
    });
  });

  describe('selecting', () => {
    const pick = async () => {
      await userEvent.type(searchBox(), 'ون');
      await userEvent.click(screen.getByRole('button', { name: 'ون بيس' }));
    };

    it('stores the manga id in the form', async () => {
      setup({ result: { data: makePage([mine]) } });

      await pick();

      expect(formik.values.mangaId).toBe('m1');
    });

    it('replaces the search with the selected manga', async () => {
      setup({ result: { data: makePage([mine]) } });

      await pick();

      expect(screen.queryByRole('searchbox')).toBeNull();
      expect(screen.queryByRole('list')).toBeNull();
      expect(screen.getByText('ون بيس')).toBeInTheDocument();
    });

    it('clears the form value and returns to search when changed', async () => {
      setup({ result: { data: makePage([mine]) } });
      await pick();

      await userEvent.click(
        screen.getByRole('button', { name: 'تغيير المانجا' }),
      );

      expect(formik.values.mangaId).toBe('');
      expect(searchBox()).toHaveValue('');
    });
  });

  describe('validation feedback', () => {
    it('does not show the error before the field is touched', () => {
      setup();

      expect(screen.queryByText('اختر المانجا')).toBeNull();
      expect(searchBox()).toHaveAttribute('aria-invalid', 'false');
    });

    it('shows the error once the field is touched', async () => {
      setup({ initialTouched: true });

      expect(await screen.findByText('اختر المانجا')).toBeInTheDocument();
      expect(searchBox()).toHaveAttribute('aria-invalid', 'true');
    });

    it('marks the field touched on blur', async () => {
      setup();

      await userEvent.click(searchBox());
      await userEvent.tab();

      expect(formik.touched.mangaId).toBe(true);
      expect(await screen.findByText('اختر المانجا')).toBeInTheDocument();
    });
  });
});
