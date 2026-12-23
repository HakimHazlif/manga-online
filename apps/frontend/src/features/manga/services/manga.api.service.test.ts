import { parseChapterListParams } from '@/features/chapter/utils/chapterListParams';
import { parseMangaListParams } from '../utils/mangaListParams';
import {
  jsonResponse,
  makeManga,
  pageOf,
} from '@/__test__/utils/dashboardManga';
import { MangaApiService } from './manga.api.service';

const fetchMock = global.fetch as jest.Mock;

/** The `[url, init]` of the only request a test made. */
const lastRequest = () => {
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
  return { url, init, headers: init.headers as Headers };
};

const listParams = (overrides = {}) => ({
  ...parseMangaListParams(new URLSearchParams()),
  ...overrides,
});

describe('MangaApiService (dashboard requests)', () => {
  beforeEach(() => fetchMock.mockReset());

  describe('getByUser', () => {
    it('asks for the page of manga the user can manage, newest first, with the session cookie', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({
          status: 'success',
          data: [],
          metadata: pageOf([]).pagination,
        }),
      );

      await MangaApiService.getByUser(listParams({ page: 3 }));

      const { url, init } = lastRequest();
      expect(url).toMatch(
        /\/manga\/mine\?page=3&sortBy=createdAt&sortOrder=DESC$/,
      );
      expect(init.method).toBe('GET');
      expect(init.credentials).toBe('include');
    });

    it('does not send the user id: the backend decides what the user may see', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({
          status: 'success',
          data: [],
          metadata: pageOf([]).pagination,
        }),
      );

      await MangaApiService.getByUser(listParams());

      expect(lastRequest().url).not.toMatch(/userId/i);
    });

    it('sends every filter, the search and the sorting in one request', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({
          status: 'success',
          data: [],
          metadata: pageOf([]).pagination,
        }),
      );
      const uuid = '11111111-1111-4111-8111-111111111111';

      await MangaApiService.getByUser(
        listParams({
          page: 2,
          search: 'one piece',
          statusId: uuid,
          typeId: uuid,
          author: 'Oda',
          artist: 'Sam',
          username: 'ali',
          sortBy: 'views',
          sortOrder: 'ASC',
        }),
      );

      const query = new URL(lastRequest().url, 'http://x').searchParams;
      expect(Object.fromEntries(query)).toEqual({
        page: '2',
        search: 'one piece',
        statusId: uuid,
        typeId: uuid,
        author: 'Oda',
        artist: 'Sam',
        username: 'ali',
        sortBy: 'views',
        sortOrder: 'ASC',
      });
    });

    it('leaves out a search that is too short for the backend', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({
          status: 'success',
          data: [],
          metadata: pageOf([]).pagination,
        }),
      );

      await MangaApiService.getByUser(listParams({ search: 'a' }));

      expect(lastRequest().url).not.toMatch(/search=/);
    });

    it('returns the list with its pagination', async () => {
      const manga = makeManga();
      const { pagination } = pageOf([manga], 4);
      fetchMock.mockResolvedValue(
        jsonResponse({
          status: 'success',
          data: [manga],
          metadata: pagination,
        }),
      );

      const result = await MangaApiService.getByUser(listParams());

      expect(result.data).toHaveLength(1);
      expect(result.pagination.pages).toBe(4);
    });

    it('throws the message of the server when the request is refused', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse(
          { status: 'fail', message: 'غير مسموح لك بالقيام بهذا الإجراء' },
          { ok: false, status: 403 },
        ),
      );

      await expect(MangaApiService.getByUser(listParams())).rejects.toThrow(
        'غير مسموح لك بالقيام بهذا الإجراء',
      );
    });

    it('throws a default message when the server cannot be reached', async () => {
      fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

      await expect(MangaApiService.getByUser(listParams())).rejects.toThrow();
    });
  });

  describe('create', () => {
    it('POSTs multipart form data with the session cookie', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ status: 'success', data: makeManga() }),
      );

      await MangaApiService.create({
        name: 'Naruto',
        slug: 'naruto',
        statusId: 'status-1',
        categoryIds: ['c1', 'c2'],
      });

      const { url, init } = lastRequest();
      const body = init.body as FormData;
      expect(url).toMatch(/\/manga$/);
      expect(init.method).toBe('POST');
      expect(init.credentials).toBe('include');
      expect(body).toBeInstanceOf(FormData);
      expect(body.get('name')).toBe('Naruto');
      expect(body.get('categoryIds')).toBe('["c1","c2"]');
    });

    it('lets the browser set the multipart boundary (no JSON content type)', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ status: 'success', data: makeManga() }),
      );

      await MangaApiService.create({ name: 'A', slug: 'aa', statusId: 's' });

      expect(lastRequest().headers.has('Content-Type')).toBe(false);
    });

    it('sends the cover as a file', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ status: 'success', data: makeManga() }),
      );
      const cover = new File(['x'], 'cover.png', { type: 'image/png' });

      await MangaApiService.create({
        name: 'A',
        slug: 'aa',
        statusId: 's',
        cover,
      });

      expect((lastRequest().init.body as FormData).get('cover')).toBeInstanceOf(
        File,
      );
    });

    it('returns the created manga', async () => {
      const created = makeManga({ id: 'new-id' });
      fetchMock.mockResolvedValue(
        jsonResponse({ status: 'success', data: created }),
      );

      await expect(
        MangaApiService.create({ name: 'A', slug: 'aa', statusId: 's' }),
      ).resolves.toMatchObject({ id: 'new-id' });
    });

    it('throws the validation message of the server', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse(
          { status: 'fail', message: 'يوجد مانجا بهذا المعرّف مسبقا' },
          { ok: false, status: 409 },
        ),
      );

      await expect(
        MangaApiService.create({ name: 'A', slug: 'aa', statusId: 's' }),
      ).rejects.toThrow('يوجد مانجا بهذا المعرّف مسبقا');
    });
  });

  describe('updateForm', () => {
    it('PATCHes only the given manga, as multipart form data', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ status: 'success', data: makeManga() }),
      );

      await MangaApiService.updateForm({
        id: 'manga-9',
        payload: { name: 'New name', typeId: '' },
      });

      const { url, init, headers } = lastRequest();
      const body = init.body as FormData;
      expect(url).toMatch(/\/manga\/manga-9$/);
      expect(init.method).toBe('PATCH');
      expect(init.credentials).toBe('include');
      expect(headers.has('Content-Type')).toBe(false);
      expect(body.get('name')).toBe('New name');
      // An empty type is sent so the backend clears it.
      expect(body.get('typeId')).toBe('');
      expect(body.has('slug')).toBe(false);
    });

    it('asks the backend to remove the cover', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ status: 'success', data: makeManga() }),
      );

      await MangaApiService.updateForm({
        id: 'm',
        payload: { removeCover: true },
      });

      expect((lastRequest().init.body as FormData).get('cover')).toBe('false');
    });

    it('throws when the user is not allowed to edit the manga', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse(
          { status: 'fail', message: 'غير مسموح لك بالقيام بهذا الإجراء' },
          { ok: false, status: 403 },
        ),
      );

      await expect(
        MangaApiService.updateForm({ id: 'm', payload: { name: 'x' } }),
      ).rejects.toThrow('غير مسموح');
    });
  });

  describe('delete', () => {
    it('sends DELETE for the manga with the session cookie', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ status: 'success', data: {} }),
      );

      await MangaApiService.delete('manga-4');

      const { url, init } = lastRequest();
      expect(url).toMatch(/\/manga\/manga-4$/);
      expect(init.method).toBe('DELETE');
      expect(init.credentials).toBe('include');
    });

    it('accepts an empty 204 answer', async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 204,
        json: async () => ({}),
      });

      await expect(MangaApiService.delete('manga-4')).resolves.toEqual({});
    });
  });

  describe('getStatuses', () => {
    it('reads the statuses of manga', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({
          status: 'success',
          data: [{ id: 's1', label: 'مستمر' }],
        }),
      );

      const statuses = await MangaApiService.getStatuses();

      expect(lastRequest().url).toMatch(/\/manga\/statuses$/);
      expect(statuses[0].label).toBe('مستمر');
    });
  });
});

describe('MangaApiService (management page requests)', () => {
  beforeEach(() => fetchMock.mockReset());

  it('getManaged asks for one manga of the dashboard scope, with the session cookie', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ status: 'success', data: makeManga({ id: 'm1' }) }),
    );

    const manga = await MangaApiService.getManaged('m1');

    const { url, init } = lastRequest();
    expect(url).toMatch(/\/manga\/mine\/m1$/);
    expect(init.method).toBe('GET');
    expect(init.credentials).toBe('include');
    expect(manga.id).toBe('m1');
  });

  it('getManaged throws the message of the server when the manga is refused', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { status: 'fail', message: 'غير مسموح لك بالقيام بهذا الإجراء' },
        { ok: false, status: 403 },
      ),
    );

    await expect(MangaApiService.getManaged('m1')).rejects.toThrow(
      'غير مسموح لك بالقيام بهذا الإجراء',
    );
  });

  it('getManagedChapters asks for the chapters of that manga only, with the chapter filters', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        status: 'success',
        data: [],
        metadata: pageOf([]).pagination,
      }),
    );

    await MangaApiService.getManagedChapters('m1', {
      ...parseChapterListParams(new URLSearchParams()),
      number: '12',
      mine: 'true',
      sortBy: 'number',
      sortOrder: 'ASC',
    });

    const { url, init } = lastRequest();
    expect(url).toMatch(/\/manga\/mine\/m1\/chapters\?/);
    expect(init.credentials).toBe('include');
    const query = Object.fromEntries(new URL(url, 'http://x').searchParams);
    expect(query).toEqual({
      page: '1',
      number: '12',
      mine: 'true',
      sortBy: 'number',
      sortOrder: 'ASC',
    });
  });

  it('getManagedChapters never sends the manga name: the route fixes the manga', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        status: 'success',
        data: [],
        metadata: pageOf([]).pagination,
      }),
    );

    await MangaApiService.getManagedChapters('m1', {
      ...parseChapterListParams(new URLSearchParams()),
    });

    expect(lastRequest().url).not.toMatch(/mangaId|mangaName/);
  });
});
