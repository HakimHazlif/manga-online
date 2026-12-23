import {
  makeImageFile,
  makeManagedChapter,
  makeManagedPage,
} from '@/__test__/utils/chapterDashboard';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useFormikContext } from 'formik';
import ChapterFormDialog from './ChapterFormDialog';

const mockCreate = { mutate: jest.fn(), isPending: false };
const mockSave = { mutate: jest.fn(), isPending: false };
const mockUseChapterPages = jest.fn();

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { error: jest.fn(), success: jest.fn() },
}));
jest.mock('../hooks/useChapterMutations', () => ({
  useChapterMutations: () => ({ create: mockCreate, save: mockSave }),
}));
jest.mock('../hooks/useMyChapters', () => ({
  useChapterPages: (id: string) => mockUseChapterPages(id),
}));
// MangaPicker has its own suite; here it only fills `mangaId`.
jest.mock('./MangaPicker', () => ({
  __esModule: true,
  default: ({ canAddToAnyManga }: { canAddToAnyManga: boolean }) => {
    const { setFieldValue } = useFormikContext();
    return (
      <button
        type="button"
        data-any={String(canAddToAnyManga)}
        onClick={() => setFieldValue('mangaId', 'manga-9')}
      >
        pick-manga
      </button>
    );
  },
}));

let objectUrl = 0;
beforeAll(() => {
  URL.createObjectURL = jest.fn(() => `blob:preview-${++objectUrl}`);
  URL.revokeObjectURL = jest.fn();
});
beforeEach(() => {
  mockCreate.isPending = false;
  mockSave.isPending = false;
  mockUseChapterPages.mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  });
});

const field = (label: RegExp | string) => screen.getByLabelText(label);
const fileInput = () =>
  document.querySelector('input[type="file"]') as HTMLInputElement;
const submit = (name: string) => screen.getByRole('button', { name });
const imgs = () => screen.queryAllByRole('img');

const renderCreate = (canAddToAnyManga = false) => {
  const onClose = jest.fn();
  render(
    <ChapterFormDialog canAddToAnyManga={canAddToAnyManga} onClose={onClose} />,
  );
  return { onClose };
};

const chapter = makeManagedChapter({
  id: 'chapter-1',
  slug: 'chapter-12',
  number: '12',
  name: 'المواجهة',
  volume: 2,
});

const storedPages = [
  makeManagedPage('p1', { image: 'a.webp', slug: 1 }),
  makeManagedPage('p2', { image: 'b.webp', slug: 2 }),
  makeManagedPage('p3', { image: 'c.webp', slug: 3 }),
];

const renderEdit = (pages = storedPages) => {
  mockUseChapterPages.mockReturnValue({
    data: pages,
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  });
  const onClose = jest.fn();
  render(
    <ChapterFormDialog
      chapter={chapter}
      canAddToAnyManga={false}
      onClose={onClose}
    />,
  );
  return { onClose };
};

describe('ChapterFormDialog', () => {
  describe('dialog semantics', () => {
    it('is a modal dialog labelled by its title', () => {
      renderCreate();

      const dialog = screen.getByRole('dialog', { name: 'إضافة فصل جديد' });
      expect(dialog).toHaveAttribute('aria-modal', 'true');
    });

    it('closes on Escape', async () => {
      const { onClose } = renderCreate();

      await userEvent.type(field('رقم الفصل'), '{Escape}');

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('closes with the cancel button and saves nothing', async () => {
      const { onClose } = renderCreate();

      await userEvent.click(screen.getByRole('button', { name: 'إلغاء' }));

      expect(onClose).toHaveBeenCalledTimes(1);
      expect(mockCreate.mutate).not.toHaveBeenCalled();
    });
  });

  describe('creating', () => {
    const fillValid = async () => {
      await userEvent.click(screen.getByRole('button', { name: 'pick-manga' }));
      await userEvent.type(field('رقم الفصل'), '12.5');
      await userEvent.type(field(/slug/), 'chapter-12-5');
    };

    it('starts empty with the manga picker and no pages', () => {
      renderCreate();

      expect(field('رقم الفصل')).toHaveValue('');
      expect(field(/slug/)).toHaveValue('');
      expect(
        screen.getByRole('button', { name: 'pick-manga' }),
      ).toBeInTheDocument();
      expect(imgs()).toHaveLength(0);
      expect(submit('إضافة')).toBeEnabled();
    });

    it('passes the add-to-any-manga permission to the picker', () => {
      renderCreate(true);

      expect(
        screen.getByRole('button', { name: 'pick-manga' }),
      ).toHaveAttribute('data-any', 'true');
    });

    it('does not load pages for a new chapter', () => {
      renderCreate();

      expect(mockUseChapterPages).not.toHaveBeenCalled();
    });

    it('shows validation errors and sends nothing for an empty form', async () => {
      renderCreate();

      await userEvent.click(submit('إضافة'));

      expect(await screen.findByText('رقم الفصل مطلوب')).toBeInTheDocument();
      expect(screen.getByText('المعرّف (slug) مطلوب')).toBeInTheDocument();
      expect(mockCreate.mutate).not.toHaveBeenCalled();
    });

    it('rejects an invalid chapter number and slug', async () => {
      renderCreate();
      await fillValid();
      await userEvent.clear(field('رقم الفصل'));
      await userEvent.type(field('رقم الفصل'), 'abc');
      await userEvent.clear(field(/slug/));
      await userEvent.type(field(/slug/), 'Bad Slug');
      await userEvent.upload(fileInput(), makeImageFile('1.png'));

      await userEvent.click(submit('إضافة'));

      expect(
        await screen.findByText(/رقم الفصل يجب أن يكون رقما موجبا/),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/استخدم أحرفا إنجليزية صغيرة/),
      ).toBeInTheDocument();
      expect(mockCreate.mutate).not.toHaveBeenCalled();
    });

    it('requires a manga', async () => {
      renderCreate();
      await userEvent.type(field('رقم الفصل'), '1');
      await userEvent.type(field(/slug/), 'chapter-1');
      await userEvent.upload(fileInput(), makeImageFile('1.png'));

      await userEvent.click(submit('إضافة'));

      // The picker shows its own message (see MangaPicker.test).
      await waitFor(() => expect(submit('إضافة')).toBeEnabled());
      expect(mockCreate.mutate).not.toHaveBeenCalled();
    });

    it('requires at least one page and says so after the first submit', async () => {
      renderCreate();
      await fillValid();
      expect(screen.queryByRole('alert')).toBeNull();

      await userEvent.click(submit('إضافة'));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'أضف صفحة واحدة على الأقل',
      );
      expect(mockCreate.mutate).not.toHaveBeenCalled();
    });

    it('previews chosen images in the browser before any request', async () => {
      renderCreate();

      await userEvent.upload(fileInput(), [
        makeImageFile('1.png'),
        makeImageFile('2.png'),
      ]);

      expect(imgs()).toHaveLength(2);
      expect(imgs()[0]).toHaveAttribute('src', expect.stringMatching(/^blob:/));
      expect(mockCreate.mutate).not.toHaveBeenCalled();
    });

    it('sends the chapter with its page files in reading order', async () => {
      renderCreate();
      await fillValid();
      await userEvent.type(field('العنوان (اختياري)'), '  عنوان  ');
      await userEvent.type(field(/المجلد/), '3');
      const files = [
        makeImageFile('2.png'),
        makeImageFile('10.png'),
        makeImageFile('1.png'),
      ];
      await userEvent.upload(fileInput(), files);

      await userEvent.click(submit('إضافة'));

      await waitFor(() => expect(mockCreate.mutate).toHaveBeenCalledTimes(1));
      const [payload] = mockCreate.mutate.mock.calls[0];
      expect(payload).toMatchObject({
        mangaId: 'manga-9',
        slug: 'chapter-12-5',
        number: 12.5,
        name: 'عنوان',
        volume: 3,
      });
      expect(payload.images.map((f: File) => f.name)).toEqual([
        '1.png',
        '2.png',
        '10.png',
      ]);
    });

    it('omits the optional title and volume when left empty', async () => {
      renderCreate();
      await fillValid();
      await userEvent.upload(fileInput(), makeImageFile('1.png'));

      await userEvent.click(submit('إضافة'));

      await waitFor(() => expect(mockCreate.mutate).toHaveBeenCalled());
      const [payload] = mockCreate.mutate.mock.calls[0];
      expect(payload.name).toBeUndefined();
      expect(payload.volume).toBeUndefined();
    });

    it('sends the pages as the user reordered and trimmed them', async () => {
      renderCreate();
      await fillValid();
      await userEvent.upload(fileInput(), [
        makeImageFile('1.png'),
        makeImageFile('2.png'),
        makeImageFile('3.png'),
      ]);
      await userEvent.click(
        screen.getByRole('button', { name: 'إزالة الصفحة 2' }),
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'نقل الصفحة 2 إلى الأمام' }),
      );

      await userEvent.click(submit('إضافة'));

      await waitFor(() => expect(mockCreate.mutate).toHaveBeenCalled());
      expect(
        mockCreate.mutate.mock.calls[0][0].images.map((f: File) => f.name),
      ).toEqual(['3.png', '1.png']);
    });

    it('closes only after the chapter was created', async () => {
      const { onClose } = renderCreate();
      await fillValid();
      await userEvent.upload(fileInput(), makeImageFile('1.png'));
      await userEvent.click(submit('إضافة'));
      await waitFor(() => expect(mockCreate.mutate).toHaveBeenCalled());

      expect(onClose).not.toHaveBeenCalled();
      mockCreate.mutate.mock.calls[0][1].onSuccess();

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('locks the form and shows progress while creating', () => {
      mockCreate.isPending = true;
      renderCreate();

      expect(screen.queryByRole('button', { name: 'إضافة' })).toBeNull();
      expect(document.querySelector('button[type="submit"]')).toBeDisabled();
      expect(document.querySelector('fieldset')).toBeDisabled();
    });
  });

  describe('editing: before the pages arrive', () => {
    it('shows the chapter in the title', () => {
      renderEdit();

      expect(
        screen.getByRole('dialog', { name: /تعديل الفصل 12 — ون بيس/ }),
      ).toBeInTheDocument();
    });

    it('requests the pages of the edited chapter', () => {
      renderEdit();

      expect(mockUseChapterPages).toHaveBeenCalledWith('chapter-1');
    });

    it('shows a loading state and no form while pages load', () => {
      mockUseChapterPages.mockReturnValue({
        data: undefined,
        isLoading: true,
        isError: false,
        refetch: jest.fn(),
      });
      render(
        <ChapterFormDialog
          chapter={chapter}
          canAddToAnyManga={false}
          onClose={jest.fn()}
        />,
      );

      expect(screen.getByText('جار تحميل الصفحات')).toBeInTheDocument();
      expect(screen.queryByLabelText('رقم الفصل')).toBeNull();
    });

    it('offers a retry when pages fail to load, and no form', async () => {
      const refetch = jest.fn();
      mockUseChapterPages.mockReturnValue({
        data: undefined,
        isLoading: false,
        isError: true,
        refetch,
      });
      render(
        <ChapterFormDialog
          chapter={chapter}
          canAddToAnyManga={false}
          onClose={jest.fn()}
        />,
      );

      expect(screen.getByRole('alert')).toHaveTextContent(
        'تعذر تحميل صفحات الفصل',
      );
      expect(screen.queryByLabelText('رقم الفصل')).toBeNull();
      await userEvent.click(
        screen.getByRole('button', { name: 'إعادة المحاولة' }),
      );

      expect(refetch).toHaveBeenCalledTimes(1);
    });

    it('never lets the edit form be saved without having loaded the pages', () => {
      mockUseChapterPages.mockReturnValue({
        data: undefined,
        isLoading: false,
        isError: true,
        refetch: jest.fn(),
      });
      render(
        <ChapterFormDialog
          chapter={chapter}
          canAddToAnyManga={false}
          onClose={jest.fn()}
        />,
      );

      expect(
        screen.queryByRole('button', { name: 'حفظ التعديلات' }),
      ).toBeNull();
    });
  });

  describe('editing: representing data', () => {
    it('fills the form with the current chapter', () => {
      renderEdit();

      expect(field('رقم الفصل')).toHaveValue('12');
      expect(field(/slug/)).toHaveValue('chapter-12');
      expect(field('العنوان (اختياري)')).toHaveValue('المواجهة');
      expect(field(/المجلد/)).toHaveValue('2');
    });

    it('does not let the manga be changed', () => {
      renderEdit();

      expect(screen.queryByRole('button', { name: 'pick-manga' })).toBeNull();
    });

    it('lists the stored pages in order from the stored image url', () => {
      renderEdit();

      const sources = imgs().map((img) => img.getAttribute('src'));
      expect(sources).toEqual([
        '/img/manga/one-piece/chapter-12/a.webp',
        '/img/manga/one-piece/chapter-12/b.webp',
        '/img/manga/one-piece/chapter-12/c.webp',
      ]);
      expect(screen.queryByText('جديدة')).toBeNull();
    });

    it('shows externally hosted pages from their own url', () => {
      renderEdit([
        makeManagedPage('p1', {
          image: 'https://cdn.example.com/a.jpg',
          external: true,
        }),
      ]);

      expect(imgs()[0]).toHaveAttribute('src', 'https://cdn.example.com/a.jpg');
    });

    it('leaves optional fields empty for a chapter without title or volume', () => {
      mockUseChapterPages.mockReturnValue({
        data: storedPages,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });
      render(
        <ChapterFormDialog
          chapter={makeManagedChapter({ name: '', volume: null })}
          canAddToAnyManga={false}
          onClose={jest.fn()}
        />,
      );

      expect(field('العنوان (اختياري)')).toHaveValue('');
      expect(field(/المجلد/)).toHaveValue('');
    });
  });

  describe('editing: saving', () => {
    it('closes without any request when nothing changed', async () => {
      const { onClose } = renderEdit();

      await userEvent.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
      expect(mockSave.mutate).not.toHaveBeenCalled();
    });

    it('sends only the changed field and no page sync', async () => {
      renderEdit();
      await userEvent.clear(field('رقم الفصل'));
      await userEvent.type(field('رقم الفصل'), '13');

      await userEvent.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(mockSave.mutate).toHaveBeenCalledTimes(1));
      const [args] = mockSave.mutate.mock.calls[0];
      expect(args.update).toEqual({ id: 'chapter-1', body: { number: 13 } });
      expect(args.pages).toBeUndefined();
    });

    it('sends the new slug and a trimmed title', async () => {
      renderEdit();
      await userEvent.clear(field(/slug/));
      await userEvent.type(field(/slug/), 'chapter-13');
      await userEvent.clear(field('العنوان (اختياري)'));
      await userEvent.type(field('العنوان (اختياري)'), '  عنوان جديد ');

      await userEvent.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(mockSave.mutate).toHaveBeenCalled());
      expect(mockSave.mutate.mock.calls[0][0].update.body).toEqual({
        slug: 'chapter-13',
        name: 'عنوان جديد',
      });
    });

    it('clears optional fields with null', async () => {
      renderEdit();
      await userEvent.clear(field('العنوان (اختياري)'));
      await userEvent.clear(field(/المجلد/));

      await userEvent.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(mockSave.mutate).toHaveBeenCalled());
      expect(mockSave.mutate.mock.calls[0][0].update.body).toEqual({
        name: null,
        volume: null,
      });
    });

    it('validates before saving', async () => {
      renderEdit();
      await userEvent.clear(field('رقم الفصل'));

      await userEvent.click(submit('حفظ التعديلات'));

      expect(await screen.findByText('رقم الفصل مطلوب')).toBeInTheDocument();
      expect(mockSave.mutate).not.toHaveBeenCalled();
    });

    it('syncs only the pages when only pages changed', async () => {
      renderEdit();
      await userEvent.click(
        screen.getByRole('button', { name: 'إزالة الصفحة 2' }),
      );

      await userEvent.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(mockSave.mutate).toHaveBeenCalled());
      const [args] = mockSave.mutate.mock.calls[0];
      expect(args.update).toBeUndefined();
      expect(args.pages).toEqual({
        chapterId: 'chapter-1',
        order: [{ id: 'p1' }, { id: 'p3' }],
        images: [],
      });
    });

    it('sends the new order of kept pages', async () => {
      renderEdit();
      await userEvent.click(
        screen.getByRole('button', { name: 'نقل الصفحة 3 إلى الأمام' }),
      );

      await userEvent.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(mockSave.mutate).toHaveBeenCalled());
      expect(mockSave.mutate.mock.calls[0][0].pages.order).toEqual([
        { id: 'p1' },
        { id: 'p3' },
        { id: 'p2' },
      ]);
    });

    it('maps new pages to upload indexes in their final position', async () => {
      renderEdit();
      const added = [makeImageFile('x.png'), makeImageFile('y.png')];
      await userEvent.upload(fileInput(), added);
      // move the first new page (position 4) to the front
      await userEvent.click(
        screen.getByRole('button', { name: 'نقل الصفحة 4 إلى الأمام' }),
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'نقل الصفحة 3 إلى الأمام' }),
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'نقل الصفحة 2 إلى الأمام' }),
      );

      await userEvent.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(mockSave.mutate).toHaveBeenCalled());
      const { pages } = mockSave.mutate.mock.calls[0][0];
      // every upload index points at a file, in order of appearance
      const uploads = pages.order.filter((o: object) => 'upload' in o);
      expect(uploads).toEqual([{ upload: 0 }, { upload: 1 }]);
      expect(pages.images.map((f: File) => f.name)).toEqual(['x.png', 'y.png']);
      expect(pages.order).toHaveLength(5);
    });

    it('sends fields and pages together when both changed', async () => {
      renderEdit();
      await userEvent.clear(field('رقم الفصل'));
      await userEvent.type(field('رقم الفصل'), '13');
      await userEvent.click(
        screen.getByRole('button', { name: 'إزالة الصفحة 1' }),
      );

      await userEvent.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(mockSave.mutate).toHaveBeenCalled());
      const [args] = mockSave.mutate.mock.calls[0];
      expect(args.update).toBeDefined();
      expect(args.pages.order).toEqual([{ id: 'p2' }, { id: 'p3' }]);
    });

    it('refuses to save a chapter whose pages were all removed', async () => {
      renderEdit([storedPages[0]]);
      await userEvent.click(
        screen.getByRole('button', { name: 'إزالة الصفحة 1' }),
      );

      await userEvent.click(submit('حفظ التعديلات'));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'أضف صفحة واحدة على الأقل',
      );
      expect(mockSave.mutate).not.toHaveBeenCalled();
    });

    it('closes only after the save succeeded', async () => {
      const { onClose } = renderEdit();
      await userEvent.click(
        screen.getByRole('button', { name: 'إزالة الصفحة 1' }),
      );
      await userEvent.click(submit('حفظ التعديلات'));
      await waitFor(() => expect(mockSave.mutate).toHaveBeenCalled());

      expect(onClose).not.toHaveBeenCalled();
      mockSave.mutate.mock.calls[0][1].onSuccess();

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('locks the form while saving', () => {
      mockSave.isPending = true;
      renderEdit();

      expect(document.querySelector('button[type="submit"]')).toBeDisabled();
      expect(document.querySelector('fieldset')).toBeDisabled();
    });
  });
});
