import {
  makeImageFile,
  makeManagedChapter,
} from '@/__test__/utils/chapterDashboard';
import { ChapterApiService } from './chapter.api.service';
import { CHAPTER_ROUTE } from '../apis/chapter.api';
import { parseChapterListParams } from '../utils/chapterListParams';
import { chapterPageOf, jsonResponse } from '@/__test__/utils/dashboardManga';
import { ManagedChapter } from '../types/chapterManagement';

jest.mock('next/cache', () => ({ unstable_cache: jest.fn((fn) => fn) }));

const fetchMock = global.fetch as jest.Mock;

const envelope = (data: ManagedChapter[]) =>
  jsonResponse({
    status: 'success',
    data,
    metadata: chapterPageOf(data).pagination,
  });

const respond = (body: unknown, init: { status?: number } = {}) =>
  fetchMock.mockResolvedValueOnce({
    status: init.status ?? 200,
    ok: (init.status ?? 200) < 400,
    json: async () => body,
  });

const lastCall = () => {
  const [url, options] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
  return { url: url as string, options: options as RequestInit };
};

const entries = (body: BodyInit | null | undefined) =>
  Array.from((body as FormData).entries());

beforeEach(() => fetchMock.mockReset());

describe('ChapterApiService dashboard requests', () => {
  describe('getMine', () => {
    beforeEach(() => fetchMock.mockReset());

    it('returns the chapters with their pagination', async () => {
      const chapter = makeManagedChapter();
      respond({
        status: 'success',
        data: [chapter],
        metadata: { pages: 4 },
      });

      const result = await ChapterApiService.getMine(
        parseChapterListParams(new URLSearchParams('page=2')),
      );

      expect(lastCall().url).toContain('/chapters/mine?page=2');
      expect(result.data).toHaveLength(1);
      expect(result.pagination).toEqual({ pages: 4 });
    });

    it('surfaces the server message when the request fails', async () => {
      respond({ status: 'fail', message: 'غير مسموح' }, { status: 403 });

      await expect(
        ChapterApiService.getMine(
          parseChapterListParams(new URLSearchParams('page=2')),
        ),
      ).rejects.toThrow('غير مسموح');
    });

    it('sends the filters, search and sorting to /chapters/mine with the session cookie', async () => {
      fetchMock.mockResolvedValue(envelope([makeManagedChapter()]));

      await ChapterApiService.getMine(
        parseChapterListParams(
          new URLSearchParams('number=3&mangaName=one&search=ab&sort=views'),
        ),
      );

      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toContain('/chapters/mine?');
      expect(url).toContain('number=3');
      expect(url).toContain('mangaName=one');
      expect(url).toContain('search=ab');
      expect(init.credentials).toBe('include');
      expect(init.method).toBe('GET');
    });

    it('leaves out a search that is too short', async () => {
      fetchMock.mockResolvedValue(envelope([]));

      await ChapterApiService.getMine(
        parseChapterListParams(new URLSearchParams('search=a')),
      );

      expect(fetchMock.mock.calls[0][0]).not.toContain('search=');
    });

    it('fails with a message when the request is refused', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse(
          { status: 'fail', message: 'ممنوع' },
          { ok: false, status: 403 },
        ),
      );

      await expect(
        ChapterApiService.getMine(
          parseChapterListParams(new URLSearchParams()),
        ),
      ).rejects.toThrow();
    });
  });

  describe('getPages', () => {
    it('returns the pages of the chapter', async () => {
      respond({ status: 'success', data: [{ id: 'p1' }] });

      await expect(ChapterApiService.getPages('c1')).resolves.toEqual([
        { id: 'p1' },
      ]);
      expect(lastCall().url).toBe(`${CHAPTER_ROUTE}/c1/pages`);
    });
  });

  describe('create', () => {
    const payload = {
      mangaId: 'manga-1',
      slug: 'chapter-12',
      number: 12.5,
      name: 'عنوان',
      volume: 3,
      images: [makeImageFile('b.png'), makeImageFile('a.png')],
    };

    it('sends the fields and the images as one multipart request', async () => {
      respond({ status: 'success', data: { id: 'c1' } }, { status: 201 });

      await ChapterApiService.create(payload);

      const { url, options } = lastCall();
      expect(url).toBe(CHAPTER_ROUTE);
      expect(options.method).toBe('POST');
      expect(options.body).toBeInstanceOf(FormData);

      const sent = entries(options.body);
      expect(sent.filter(([k]) => k !== 'images')).toEqual([
        ['mangaId', 'manga-1'],
        ['slug', 'chapter-12'],
        ['number', '12.5'],
        ['name', 'عنوان'],
        ['volume', '3'],
      ]);
    });

    it('keeps the images in reading order, under the `images` field', async () => {
      respond({ status: 'success', data: {} }, { status: 201 });

      await ChapterApiService.create(payload);

      const images = entries(lastCall().options.body).filter(
        ([k]) => k === 'images',
      );
      expect(images.map(([, file]) => (file as File).name)).toEqual([
        'b.png',
        'a.png',
      ]);
    });

    it('leaves out optional fields that were not set', async () => {
      respond({ status: 'success', data: {} }, { status: 201 });

      await ChapterApiService.create({
        ...payload,
        name: undefined,
        volume: undefined,
      });

      const keys = entries(lastCall().options.body).map(([k]) => k);
      expect(keys).not.toContain('name');
      expect(keys).not.toContain('volume');
    });

    it('never sets a JSON Content-Type on the multipart body', async () => {
      respond({ status: 'success', data: {} }, { status: 201 });

      await ChapterApiService.create(payload);

      const headers = new Headers(lastCall().options.headers);
      expect(headers.has('Content-Type')).toBe(false);
    });

    it('sends the session cookie', async () => {
      respond({ status: 'success', data: {} }, { status: 201 });

      await ChapterApiService.create(payload);

      expect(lastCall().options.credentials).toBe('include');
    });

    it('rejects with the server message, e.g. a duplicated slug', async () => {
      respond(
        { status: 'fail', message: 'يوجد فصل بهذا المعرّف' },
        { status: 409 },
      );

      await expect(ChapterApiService.create(payload)).rejects.toThrow(
        'يوجد فصل بهذا المعرّف',
      );
    });
  });

  describe('update', () => {
    it('sends only the given fields as JSON to the chapter', async () => {
      respond({ status: 'success', data: { id: 'c1' } });

      await ChapterApiService.update({
        id: 'c1',
        body: { name: null, number: 3 },
      });

      const { url, options } = lastCall();
      expect(url).toBe(`${CHAPTER_ROUTE}/c1`);
      expect(options.method).toBe('PATCH');
      expect(JSON.parse(options.body as string)).toEqual({
        name: null,
        number: 3,
      });
      expect(new Headers(options.headers).get('Content-Type')).toBe(
        'application/json',
      );
    });
  });

  describe('syncPages', () => {
    it('sends the final order as JSON and the new files by upload index', async () => {
      respond({ status: 'success', data: [] });
      const order = [{ id: 'p3' }, { upload: 0 }, { id: 'p1' }, { upload: 1 }];
      const images = [makeImageFile('x.png'), makeImageFile('y.png')];

      await ChapterApiService.syncPages({ chapterId: 'c1', order, images });

      const { url, options } = lastCall();
      expect(url).toBe(`${CHAPTER_ROUTE}/c1/pages`);
      expect(options.method).toBe('PUT');

      const sent = entries(options.body);
      expect(JSON.parse(sent[0][1] as string)).toEqual(order);
      expect(sent[0][0]).toBe('order');
      expect(sent.slice(1).map(([k, f]) => [k, (f as File).name])).toEqual([
        ['images', 'x.png'],
        ['images', 'y.png'],
      ]);
    });

    it('sends no files when only reordering or removing', async () => {
      respond({ status: 'success', data: [] });

      await ChapterApiService.syncPages({
        chapterId: 'c1',
        order: [{ id: 'p2' }, { id: 'p1' }],
        images: [],
      });

      expect(entries(lastCall().options.body).map(([k]) => k)).toEqual([
        'order',
      ]);
    });
  });

  describe('delete', () => {
    it('deletes by id and accepts an empty 204 response', async () => {
      fetchMock.mockResolvedValueOnce({ status: 204, ok: true });

      await expect(ChapterApiService.delete('c1')).resolves.toEqual({});

      const { url, options } = lastCall();
      expect(url).toBe(`${CHAPTER_ROUTE}/c1`);
      expect(options.method).toBe('DELETE');
    });

    it('rejects with the server message when the user may not delete', async () => {
      respond({ status: 'fail', message: 'غير مسموح لك' }, { status: 403 });

      await expect(ChapterApiService.delete('c1')).rejects.toThrow(
        'غير مسموح لك',
      );
    });
  });
});
