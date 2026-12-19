import {
  MangaListParams,
  countActiveMangaFilters,
  parseMangaListParams,
  toMangaListQuery,
} from './mangaListParams';

const UUID = '11111111-1111-4111-8111-111111111111';

const parse = (query = '') => parseMangaListParams(new URLSearchParams(query));
const queryOf = (params: MangaListParams) =>
  Object.fromEntries(new URLSearchParams(toMangaListQuery(params)));

describe('parseMangaListParams', () => {
  it('has the defaults when the address says nothing: newest first, no filter', () => {
    expect(parse()).toEqual({
      page: 1,
      search: '',
      statusId: '',
      typeId: '',
      author: '',
      artist: '',
      username: '',
      sortBy: 'createdAt',
      sortOrder: 'DESC',
    });
  });

  it('reads every param of the address', () => {
    const params = parse(
      `page=3&search=one&statusId=${UUID}&typeId=${UUID}&author=Oda&artist=Sam&username=ali&sortBy=views&sortOrder=ASC`,
    );

    expect(params).toEqual({
      page: 3,
      search: 'one',
      statusId: UUID,
      typeId: UUID,
      author: 'Oda',
      artist: 'Sam',
      username: 'ali',
      sortBy: 'views',
      sortOrder: 'ASC',
    });
  });

  it('accepts the two sort fields of the dashboard', () => {
    expect(parse('sortBy=views').sortBy).toBe('views');
    expect(parse('sortBy=releaseDate').sortBy).toBe('releaseDate');
  });

  it.each(['name', 'password', 'views;drop'])(
    'ignores the sort field %p',
    (field) => {
      expect(parse(`sortBy=${field}`).sortBy).toBe('createdAt');
    },
  );

  it('ignores a sort order that is not ASC or DESC', () => {
    expect(parse('sortOrder=desc').sortOrder).toBe('DESC');
    expect(parse('sortOrder=random').sortOrder).toBe('DESC');
  });

  it('ignores a status or type that is not an id, so the backend is not asked with it', () => {
    const params = parse('statusId=abc&typeId=1 OR 1=1');

    expect(params.statusId).toBe('');
    expect(params.typeId).toBe('');
  });
});

describe('toMangaListQuery', () => {
  it('always sends the page and the sorting', () => {
    expect(queryOf(parse())).toEqual({
      page: '1',
      sortBy: 'createdAt',
      sortOrder: 'DESC',
    });
  });

  it('sends the filters, the search and the sorting together', () => {
    const query = queryOf(
      parse(`search=one&statusId=${UUID}&author=Oda&sortBy=views`),
    );

    expect(query).toMatchObject({
      search: 'one',
      statusId: UUID,
      author: 'Oda',
      sortBy: 'views',
    });
  });

  it('leaves out the filters that are empty', () => {
    expect(Object.keys(queryOf(parse('author=Oda')))).toEqual([
      'page',
      'author',
      'sortBy',
      'sortOrder',
    ]);
  });

  it('leaves out a search shorter than two characters', () => {
    expect(queryOf(parse('search=a'))).not.toHaveProperty('search');
  });
});

describe('countActiveMangaFilters', () => {
  it('counts none for the defaults', () => {
    expect(countActiveMangaFilters(parse())).toBe(0);
  });

  it('counts the search and each filter, but not the sorting or the page', () => {
    expect(
      countActiveMangaFilters(
        parse(`page=3&sortBy=views&search=one&author=Oda&typeId=${UUID}`),
      ),
    ).toBe(3);
  });

  it('does not count a search that is too short to be sent', () => {
    expect(countActiveMangaFilters(parse('search=a'))).toBe(0);
  });
});
