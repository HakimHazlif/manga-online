import { act, renderHook } from '@testing-library/react';
import toast from 'react-hot-toast';
import { makeImageFile } from '@/__test__/utils/chapterDashboard';
import { PageDraft } from '../types/chapterManagement';
import {
  MAX_CHAPTER_PAGES,
  MAX_PAGE_IMAGE_SIZE,
  usePageDrafts,
} from './usePageDrafts';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { error: jest.fn(), success: jest.fn() },
}));

let counter = 0;
const createObjectURL = jest.fn();
const revokeObjectURL = jest.fn();

const existing = (id: string): PageDraft => ({
  key: id,
  kind: 'existing',
  id,
  src: `/img/${id}.webp`,
});

const keys = (pages: PageDraft[]) => pages.map((p) => p.key);
const names = (pages: PageDraft[]) =>
  pages.map((p) => (p.kind === 'new' ? p.file.name : p.id));

beforeEach(() => {
  counter = 0;
  createObjectURL.mockImplementation(() => `blob:preview-${++counter}`);
  Object.assign(URL, { createObjectURL, revokeObjectURL });
});

describe('usePageDrafts', () => {
  describe('starting state', () => {
    it('starts empty by default', () => {
      const { result } = renderHook(() => usePageDrafts());

      expect(result.current.pages).toEqual([]);
    });

    it('starts with the pages it is given, in order', () => {
      const { result } = renderHook(() =>
        usePageDrafts([existing('a'), existing('b')]),
      );

      expect(keys(result.current.pages)).toEqual(['a', 'b']);
    });
  });

  describe('addFiles', () => {
    it('adds new pages with a local preview and nothing sent anywhere', () => {
      const { result } = renderHook(() => usePageDrafts());
      const file = makeImageFile('1.png');

      act(() => result.current.addFiles([file]));

      expect(result.current.pages).toEqual([
        { key: 'new-1', kind: 'new', file, src: 'blob:preview-1' },
      ]);
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('appends after the existing pages', () => {
      const { result } = renderHook(() => usePageDrafts([existing('a')]));

      act(() => result.current.addFiles([makeImageFile('1.png')]));

      expect(names(result.current.pages)).toEqual(['a', '1.png']);
    });

    it('sorts a batch by file name, naturally (2 before 10)', () => {
      const { result } = renderHook(() => usePageDrafts());

      act(() =>
        result.current.addFiles([
          makeImageFile('10.png'),
          makeImageFile('2.png'),
          makeImageFile('1.png'),
        ]),
      );

      expect(names(result.current.pages)).toEqual(['1.png', '2.png', '10.png']);
    });

    it('accepts a FileList-like value and not only arrays', () => {
      const { result } = renderHook(() => usePageDrafts());
      const files = [makeImageFile('a.png')];
      const list = {
        0: files[0],
        length: 1,
        [Symbol.iterator]: () => files[Symbol.iterator](),
      } as unknown as FileList;

      act(() => result.current.addFiles(list));

      expect(result.current.pages).toHaveLength(1);
    });

    it('gives every new page a unique key across batches', () => {
      const { result } = renderHook(() => usePageDrafts());

      act(() => result.current.addFiles([makeImageFile('a.png')]));
      act(() => result.current.addFiles([makeImageFile('a.png')]));

      expect(new Set(keys(result.current.pages)).size).toBe(2);
    });

    it.each([
      ['jpeg', 'image/jpeg'],
      ['png', 'image/png'],
      ['webp', 'image/webp'],
    ])('accepts %s', (_name, type) => {
      const { result } = renderHook(() => usePageDrafts());

      act(() => result.current.addFiles([makeImageFile('a', { type })]));

      expect(result.current.pages).toHaveLength(1);
      expect(toast.error).not.toHaveBeenCalled();
    });

    it.each([
      ['gif', 'image/gif'],
      ['svg', 'image/svg+xml'],
      ['pdf', 'application/pdf'],
      ['html', 'text/html'],
      ['unknown type', ''],
    ])('rejects %s and tells the user', (_name, type) => {
      const { result } = renderHook(() => usePageDrafts());

      act(() => result.current.addFiles([makeImageFile('a', { type })]));

      expect(result.current.pages).toEqual([]);
      expect(createObjectURL).not.toHaveBeenCalled();
      expect(toast.error).toHaveBeenCalledTimes(1);
    });

    it('accepts a file of exactly the size limit and rejects one byte more', () => {
      const { result } = renderHook(() => usePageDrafts());

      act(() =>
        result.current.addFiles([
          makeImageFile('ok.png', { size: MAX_PAGE_IMAGE_SIZE }),
          makeImageFile('big.png', { size: MAX_PAGE_IMAGE_SIZE + 1 }),
        ]),
      );

      expect(names(result.current.pages)).toEqual(['ok.png']);
      expect(toast.error).toHaveBeenCalledTimes(1);
    });

    it('keeps the valid files of a mixed batch', () => {
      const { result } = renderHook(() => usePageDrafts());

      act(() =>
        result.current.addFiles([
          makeImageFile('1.png'),
          makeImageFile('doc.pdf', { type: 'application/pdf' }),
          makeImageFile('2.png'),
        ]),
      );

      expect(names(result.current.pages)).toEqual(['1.png', '2.png']);
      expect(toast.error).toHaveBeenCalledTimes(1);
    });

    it('does nothing for an empty batch', () => {
      const { result } = renderHook(() => usePageDrafts());

      act(() => result.current.addFiles([]));

      expect(result.current.pages).toEqual([]);
      expect(toast.error).not.toHaveBeenCalled();
    });

    describe('page limit', () => {
      const many = (count: number) =>
        Array.from({ length: count }, (_, i) => makeImageFile(`${i}.png`));

      it(`never lets a chapter exceed ${MAX_CHAPTER_PAGES} pages`, () => {
        const { result } = renderHook(() => usePageDrafts());

        act(() => result.current.addFiles(many(MAX_CHAPTER_PAGES + 5)));

        expect(result.current.pages).toHaveLength(MAX_CHAPTER_PAGES);
        expect(toast.error).toHaveBeenCalledTimes(1);
      });

      it('counts the existing pages towards the limit', () => {
        const initial = Array.from({ length: MAX_CHAPTER_PAGES - 1 }, (_, i) =>
          existing(`p${i}`),
        );
        const { result } = renderHook(() => usePageDrafts(initial));

        act(() => result.current.addFiles(many(3)));

        expect(result.current.pages).toHaveLength(MAX_CHAPTER_PAGES);
        expect(toast.error).toHaveBeenCalledTimes(1);
      });

      it('adds nothing when the chapter is already full', () => {
        const initial = Array.from({ length: MAX_CHAPTER_PAGES }, (_, i) =>
          existing(`p${i}`),
        );
        const { result } = renderHook(() => usePageDrafts(initial));

        act(() => result.current.addFiles(many(1)));

        expect(result.current.pages).toHaveLength(MAX_CHAPTER_PAGES);
        expect(createObjectURL).not.toHaveBeenCalled();
      });
    });
  });

  describe('remove', () => {
    it('removes a page by key and keeps the order of the others', () => {
      const { result } = renderHook(() =>
        usePageDrafts([existing('a'), existing('b'), existing('c')]),
      );

      act(() => result.current.remove('b'));

      expect(keys(result.current.pages)).toEqual(['a', 'c']);
    });

    it('releases the preview URL of a removed new page', () => {
      const { result } = renderHook(() => usePageDrafts());
      act(() => result.current.addFiles([makeImageFile('a.png')]));
      const [page] = result.current.pages;

      act(() => result.current.remove(page.key));

      expect(revokeObjectURL).toHaveBeenCalledWith('blob:preview-1');
      expect(result.current.pages).toEqual([]);
    });

    it('does not revoke anything for a stored page', () => {
      const { result } = renderHook(() => usePageDrafts([existing('a')]));

      act(() => result.current.remove('a'));

      expect(revokeObjectURL).not.toHaveBeenCalled();
    });

    it('ignores an unknown key', () => {
      const { result } = renderHook(() => usePageDrafts([existing('a')]));

      act(() => result.current.remove('nope'));

      expect(keys(result.current.pages)).toEqual(['a']);
    });
  });

  describe('move', () => {
    const setup = () =>
      renderHook(() =>
        usePageDrafts([existing('a'), existing('b'), existing('c')]),
      );

    it('moves a page forward', () => {
      const { result } = setup();

      act(() => result.current.move(2, 0));

      expect(keys(result.current.pages)).toEqual(['c', 'a', 'b']);
    });

    it('moves a page backward', () => {
      const { result } = setup();

      act(() => result.current.move(0, 2));

      expect(keys(result.current.pages)).toEqual(['b', 'c', 'a']);
    });

    it.each([
      ['to itself', 1, 1],
      ['before the start', 1, -1],
      ['after the end', 1, 3],
    ])('ignores a move %s', (_label, from, to) => {
      const { result } = setup();

      act(() => result.current.move(from, to));

      expect(keys(result.current.pages)).toEqual(['a', 'b', 'c']);
    });

    it('never drops or duplicates a page', () => {
      const { result } = setup();

      act(() => result.current.move(0, 1));
      act(() => result.current.move(2, 0));
      act(() => result.current.move(1, 2));

      expect([...keys(result.current.pages)].sort()).toEqual(['a', 'b', 'c']);
    });
  });

  describe('cleanup', () => {
    it('releases every remaining preview URL on unmount', () => {
      const { result, unmount } = renderHook(() => usePageDrafts());
      act(() =>
        result.current.addFiles([
          makeImageFile('1.png'),
          makeImageFile('2.png'),
        ]),
      );

      unmount();

      expect(revokeObjectURL).toHaveBeenCalledWith('blob:preview-1');
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:preview-2');
    });

    it('does not release a URL twice after it was removed', () => {
      const { result, unmount } = renderHook(() => usePageDrafts());
      act(() => result.current.addFiles([makeImageFile('1.png')]));
      act(() => result.current.remove(result.current.pages[0].key));
      revokeObjectURL.mockClear();

      unmount();

      expect(revokeObjectURL).not.toHaveBeenCalled();
    });
  });
});
