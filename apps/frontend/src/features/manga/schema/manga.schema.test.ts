import { validateYupSchema } from 'formik';
import {
  CATEGORY_NAME_LENGTH,
  CATEGORY_SLUG_LENGTH,
  MangaFormData,
  SLUG_PATTERN,
  TAB_FIELDS,
  mangaSchema,
} from './manga.schema';

const validValues: MangaFormData = {
  name: 'One Piece',
  slug: 'one-piece',
  statusId: 'status-1',
  typeId: '',
  author: '',
  artist: '',
  otherNames: '',
  releaseDate: '',
  summary: '',
  caution: false,
  hot: false,
  categoryIds: [],
  newCategories: [],
};

/** The messages of every failing field, or `{}` when the values are valid. */
const errorsOf = async (overrides: Partial<MangaFormData>) => {
  try {
    await mangaSchema.validate(
      { ...validValues, ...overrides },
      { abortEarly: false },
    );
    return {};
  } catch (error) {
    const { inner } = error as { inner: { path: string; message: string }[] };
    return Object.fromEntries(
      inner.map(({ path, message }) => [path, message]),
    );
  }
};

describe('mangaSchema', () => {
  it('accepts a manga with only the required fields', async () => {
    expect(await errorsOf({})).toEqual({});
  });

  describe('name', () => {
    it('is required', async () => {
      expect(await errorsOf({ name: '   ' })).toHaveProperty('name');
    });

    it('needs at least 2 characters', async () => {
      expect(await errorsOf({ name: 'a' })).toHaveProperty('name');
      expect(await errorsOf({ name: 'ab' })).toEqual({});
    });

    it('accepts at most 250 characters', async () => {
      expect(await errorsOf({ name: 'a'.repeat(250) })).toEqual({});
      expect(await errorsOf({ name: 'a'.repeat(251) })).toHaveProperty('name');
    });
  });

  describe('slug', () => {
    it.each(['one-piece', 'naruto', 'a1-b2-c3', '2020'])(
      'accepts %s',
      async (slug) => {
        expect(await errorsOf({ slug })).toEqual({});
      },
    );

    it.each([
      'One-Piece',
      'one piece',
      'one--piece',
      '-one',
      'one-',
      'ون-بيس',
      'a_b',
      '',
    ])('rejects "%s"', async (slug) => {
      expect(await errorsOf({ slug })).toHaveProperty('slug');
    });

    it('uses the same pattern the backend uses (lowercase words joined by one dash)', () => {
      expect(SLUG_PATTERN.test('a-b')).toBe(true);
      expect(SLUG_PATTERN.test('a/b')).toBe(false);
      expect(SLUG_PATTERN.test('../a')).toBe(false);
    });
  });

  it('requires a status', async () => {
    expect(await errorsOf({ statusId: '' })).toHaveProperty('statusId');
  });

  it('accepts an empty type (no type)', async () => {
    expect(await errorsOf({ typeId: '' })).toEqual({});
  });

  describe('optional text fields', () => {
    it.each(['author', 'artist', 'otherNames'] as const)(
      '%s may be empty, but not a single character',
      async (field) => {
        expect(await errorsOf({ [field]: '' })).toEqual({});
        expect(await errorsOf({ [field]: 'a' })).toHaveProperty(field);
        expect(await errorsOf({ [field]: 'ab' })).toEqual({});
        expect(await errorsOf({ [field]: 'a'.repeat(251) })).toHaveProperty(
          field,
        );
      },
    );

    it('summary needs 10 to 5000 characters when given', async () => {
      expect(await errorsOf({ summary: 'short' })).toHaveProperty('summary');
      expect(await errorsOf({ summary: 'x'.repeat(10) })).toEqual({});
      expect(await errorsOf({ summary: 'x'.repeat(5001) })).toHaveProperty(
        'summary',
      );
    });

    it('measures the trimmed text', async () => {
      expect(await errorsOf({ author: '  a  ' })).toHaveProperty('author');
    });
  });

  describe('releaseDate', () => {
    it('accepts digits only, or nothing', async () => {
      expect(await errorsOf({ releaseDate: '' })).toEqual({});
      expect(await errorsOf({ releaseDate: '1997' })).toEqual({});
      expect(await errorsOf({ releaseDate: '19a7' })).toHaveProperty(
        'releaseDate',
      );
      expect(await errorsOf({ releaseDate: '1997-01' })).toHaveProperty(
        'releaseDate',
      );
    });
  });

  describe('new categories', () => {
    it('need a name and a slug', async () => {
      expect(
        await errorsOf({ newCategories: [{ name: 'Action', slug: 'action' }] }),
      ).toEqual({});
      expect(
        Object.keys(
          await errorsOf({ newCategories: [{ name: '', slug: 'x' }] }),
        ),
      ).toContain('newCategories[0].name');
    });
  });

  it('mirrors the backend limits of a category (2-50 characters)', () => {
    expect(CATEGORY_NAME_LENGTH).toEqual({ min: 2, max: 50 });
    expect(CATEGORY_SLUG_LENGTH).toEqual({ min: 2, max: 50 });
  });
});

describe('mangaSchema with the values Formik hands to it', () => {
  // Formik turns every empty string into `undefined` before validating.
  it('accepts a form where only the required fields are filled', async () => {
    await expect(
      validateYupSchema(validValues, mangaSchema),
    ).resolves.toBeDefined();
  });

  it('still refuses a form without a name', async () => {
    await expect(
      validateYupSchema({ ...validValues, name: '' }, mangaSchema),
    ).rejects.toBeDefined();
  });
});

describe('TAB_FIELDS', () => {
  const schemaFields = Object.keys(mangaSchema.fields);
  const tabbedFields: string[] = Object.values(TAB_FIELDS).flat();

  it('only lists fields that exist in the schema', () => {
    tabbedFields.forEach((field) => expect(schemaFields).toContain(field));
  });

  it('puts every schema field in exactly one tab, so no error is hidden', () => {
    schemaFields.forEach((field) => {
      expect(tabbedFields.filter((tabbed) => tabbed === field)).toHaveLength(1);
    });
  });
});
