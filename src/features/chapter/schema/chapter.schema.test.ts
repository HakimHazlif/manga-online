import { createChapterSchema, updateChapterSchema } from './chapter.schema';

const valid = {
  mangaId: 'manga-1',
  number: '12',
  slug: 'chapter-12',
  name: 'المواجهة',
  volume: '2',
};

const errorsOf = async (
  schema: typeof createChapterSchema | typeof updateChapterSchema,
  values: Record<string, unknown>,
) => {
  try {
    await schema.validate(values, { abortEarly: false });
    return [];
  } catch (error) {
    return (error as { inner: { path: string }[] }).inner.map((e) => e.path);
  }
};

describe('chapter form schema', () => {
  it('accepts a complete valid chapter', async () => {
    await expect(createChapterSchema.isValid(valid)).resolves.toBe(true);
  });

  it('accepts a chapter with only the required fields', async () => {
    await expect(
      createChapterSchema.isValid({
        mangaId: 'manga-1',
        number: '1',
        slug: 'chapter-1',
      }),
    ).resolves.toBe(true);
  });

  describe('number', () => {
    it.each(['1', '10', '10.5', '0.5', ' 7 '])('accepts %j', async (number) => {
      expect(await errorsOf(updateChapterSchema, { ...valid, number })).toEqual(
        [],
      );
    });

    it.each(['', 'abc', '-1', '1.', '.5', '1,5', '1e3'])(
      'rejects %j',
      async (number) => {
        expect(
          await errorsOf(updateChapterSchema, { ...valid, number }),
        ).toContain('number');
      },
    );
  });

  describe('slug', () => {
    it.each(['chapter-12', 'abc', 'a1-b2-c3', '1'])(
      'accepts %j',
      async (slug) => {
        expect(await errorsOf(updateChapterSchema, { ...valid, slug })).toEqual(
          [],
        );
      },
    );

    // The slug names the image folder on the server, so it must stay a
    // single, lower-case path segment.
    it.each([
      ['empty', ''],
      ['upper case', 'Chapter-1'],
      ['spaces', 'chapter 1'],
      ['trailing dash', 'chapter-'],
      ['double dash', 'chapter--1'],
      ['path traversal', '../etc'],
      ['path separator', 'a/b'],
      ['too long', 'a'.repeat(251)],
    ])('rejects a slug that is %s', async (_label, slug) => {
      expect(await errorsOf(updateChapterSchema, { ...valid, slug })).toContain(
        'slug',
      );
    });
  });

  describe('name', () => {
    it('is optional', async () => {
      expect(
        await errorsOf(updateChapterSchema, { ...valid, name: '' }),
      ).toEqual([]);
      expect(
        await errorsOf(updateChapterSchema, { ...valid, name: undefined }),
      ).toEqual([]);
    });

    it.each(['ab', 'a'.repeat(251)])('rejects %#', async (name) => {
      expect(await errorsOf(updateChapterSchema, { ...valid, name })).toContain(
        'name',
      );
    });
  });

  describe('volume', () => {
    it.each(['', '1', '25'])('accepts %j', async (volume) => {
      expect(await errorsOf(updateChapterSchema, { ...valid, volume })).toEqual(
        [],
      );
    });

    it.each(['0', '-1', '1.5', 'x', '01'])('rejects %j', async (volume) => {
      expect(
        await errorsOf(updateChapterSchema, { ...valid, volume }),
      ).toContain('volume');
    });
  });

  describe('mangaId', () => {
    it('is required when creating', async () => {
      expect(
        await errorsOf(createChapterSchema, { ...valid, mangaId: '' }),
      ).toEqual(['mangaId']);
    });

    it('is not asked for when editing', async () => {
      const { mangaId: _mangaId, ...withoutManga } = valid;
      void _mangaId;
      expect(await errorsOf(updateChapterSchema, withoutManga)).toEqual([]);
    });
  });
});
