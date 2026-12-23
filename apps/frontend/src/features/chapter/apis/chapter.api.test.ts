import { CHAPTER_APIS, CHAPTER_ROUTE } from './chapter.api';

describe('chapter dashboard endpoints', () => {
  describe('requests', () => {
    it.each([
      ['getMine', CHAPTER_APIS.getMine.options, 'GET'],
      ['getPages', CHAPTER_APIS.getPages.options, 'GET'],
      ['delete', CHAPTER_APIS.delete.options, 'DELETE'],
    ])(
      '%s sends the session cookie with the right method',
      (_n, options, method) => {
        expect(options).toEqual({ method, credentials: 'include' });
      },
    );

    it('create, update and syncPages send the session cookie', () => {
      const form = new FormData();

      expect(CHAPTER_APIS.create.options(form)).toMatchObject({
        method: 'POST',
        credentials: 'include',
      });
      expect(CHAPTER_APIS.update.options({ slug: 'x' })).toMatchObject({
        method: 'PATCH',
        credentials: 'include',
      });
      expect(CHAPTER_APIS.syncPages.options(form)).toMatchObject({
        method: 'PUT',
        credentials: 'include',
      });
    });
  });

  describe('urls', () => {
    it('lists the newest chapters of the requested page first', () => {
      expect(
        CHAPTER_APIS.getMine.url('page=3&sortBy=createdAt&sortOrder=DESC'),
      ).toBe(`${CHAPTER_ROUTE}/mine?page=3&sortBy=createdAt&sortOrder=DESC`);
    });

    it('targets a chapter and its pages by id', () => {
      expect(CHAPTER_APIS.getPages.url('c1')).toBe(`${CHAPTER_ROUTE}/c1/pages`);
      expect(CHAPTER_APIS.syncPages.url('c1')).toBe(
        `${CHAPTER_ROUTE}/c1/pages`,
      );
      expect(CHAPTER_APIS.update.url('c1')).toBe(`${CHAPTER_ROUTE}/c1`);
      expect(CHAPTER_APIS.delete.url('c1')).toBe(`${CHAPTER_ROUTE}/c1`);
      expect(CHAPTER_APIS.create.url).toBe(CHAPTER_ROUTE);
    });
  });

  describe('bodies', () => {
    // The browser must set the multipart boundary itself.
    it('sends uploads as FormData without forcing a Content-Type', () => {
      const form = new FormData();

      for (const options of [
        CHAPTER_APIS.create.options(form),
        CHAPTER_APIS.syncPages.options(form),
      ]) {
        expect(options.body).toBe(form);
        expect((options as { headers?: unknown }).headers).toBeUndefined();
      }
    });

    it('sends the metadata update as JSON, with `null` clearing a field', () => {
      const { body } = CHAPTER_APIS.update.options({
        name: null,
        volume: null,
      });

      expect(JSON.parse(body as string)).toEqual({ name: null, volume: null });
    });
  });
});
