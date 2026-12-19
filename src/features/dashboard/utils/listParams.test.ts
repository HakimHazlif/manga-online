import {
  MIN_SEARCH_LENGTH,
  readMatching,
  readOneOf,
  readPage,
  readText,
  toQueryString,
  toSearchQuery,
} from './listParams';

const reader = (query: string) => new URLSearchParams(query);

describe('toQueryString', () => {
  it('joins the params and encodes their values', () => {
    expect(toQueryString({ page: 2, search: 'one piece & more' })).toBe(
      'page=2&search=one+piece+%26+more',
    );
  });

  it.each([undefined, null, ''])('leaves out a %p value', (value) => {
    expect(toQueryString({ a: value, b: 'x' })).toBe('b=x');
  });

  it('keeps 0, which is a value', () => {
    expect(toQueryString({ volume: 0 })).toBe('volume=0');
  });
});

describe('readText', () => {
  it('trims the value', () => {
    expect(readText(reader('author=%20Oda%20'), 'author')).toBe('Oda');
  });

  it('is empty when the param is missing', () => {
    expect(readText(reader(''), 'author')).toBe('');
  });
});

describe('readOneOf', () => {
  const allowed = ['views', 'createdAt'] as const;

  it('keeps an allowed value', () => {
    expect(
      readOneOf(reader('sortBy=views'), 'sortBy', allowed, 'createdAt'),
    ).toBe('views');
  });

  it.each(['password', 'VIEWS', ''])(
    'falls back for %p, so the URL cannot name a field of its own',
    (value) => {
      expect(
        readOneOf(reader(`sortBy=${value}`), 'sortBy', allowed, 'createdAt'),
      ).toBe('createdAt');
    },
  );
});

describe('readMatching', () => {
  it('keeps a value that matches', () => {
    expect(readMatching(reader('volume=3'), 'volume', /^\d+$/)).toBe('3');
  });

  it('is empty for a value that does not match', () => {
    expect(readMatching(reader('volume=3x'), 'volume', /^\d+$/)).toBe('');
  });
});

describe('readPage', () => {
  it.each([
    ['page=4', 4],
    ['', 1],
    ['page=0', 1],
    ['page=-2', 1],
    ['page=1.5', 1],
    ['page=abc', 1],
  ])('%p gives page %i', (query, page) => {
    expect(readPage(reader(query))).toBe(page);
  });
});

describe('toSearchQuery', () => {
  it('trims the text', () => {
    expect(toSearchQuery('  naruto ')).toBe('naruto');
  });

  it(`drops a text shorter than ${MIN_SEARCH_LENGTH} characters, which the backend would refuse`, () => {
    expect(toSearchQuery('a')).toBe('');
    expect(toSearchQuery('  a ')).toBe('');
  });

  it('keeps a text of exactly the minimum length', () => {
    expect(toSearchQuery('ab')).toBe('ab');
  });
});
