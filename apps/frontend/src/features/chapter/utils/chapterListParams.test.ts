import {
  ChapterListParams,
  countActiveChapterFilters,
  parseChapterListParams,
  toChapterListQuery,
} from './chapterListParams';

const parse = (query = '') =>
  parseChapterListParams(new URLSearchParams(query));
const queryOf = (params: ChapterListParams) =>
  Object.fromEntries(new URLSearchParams(toChapterListQuery(params)));

describe('parseChapterListParams', () => {
  it('has the defaults when the address says nothing', () => {
    expect(parse()).toEqual({
      page: 1,
      search: '',
      number: '',
      volume: '',
      mangaName: '',
      username: '',
      mine: '',
      sortBy: 'createdAt',
      sortOrder: 'DESC',
    });
  });

  it('reads a chapter number without a volume', () => {
    const params = parse('number=12');

    expect(params.number).toBe('12');
    expect(params.volume).toBe('');
  });

  it('reads a volume without a chapter number', () => {
    const params = parse('volume=2');

    expect(params.volume).toBe('2');
    expect(params.number).toBe('');
  });

  it.each(['12', '12.5', '0'])('accepts the chapter number %s', (number) => {
    expect(parse(`number=${number}`).number).toBe(number);
  });

  it.each(['abc', '12x', '-3', '1.', '.5'])(
    'ignores the chapter number %p, which the backend would refuse',
    (number) => {
      expect(parse(`number=${number}`).number).toBe('');
    },
  );

  it.each(['2.5', '-1', 'x'])('ignores the volume %p', (volume) => {
    expect(parse(`volume=${volume}`).volume).toBe('');
  });

  it.each(['true', 'false'])('accepts mine=%s', (mine) => {
    expect(parse(`mine=${mine}`).mine).toBe(mine);
  });

  it('ignores any other value of mine', () => {
    expect(parse('mine=maybe').mine).toBe('');
  });

  it('accepts the sort fields of the chapter lists and no other', () => {
    expect(parse('sortBy=number').sortBy).toBe('number');
    expect(parse('sortBy=views').sortBy).toBe('views');
    expect(parse('sortBy=releaseDate').sortBy).toBe('createdAt');
  });
});

describe('toChapterListQuery', () => {
  it('filters by the number alone, without a volume', () => {
    expect(queryOf(parse('number=12'))).toEqual({
      page: '1',
      number: '12',
      sortBy: 'createdAt',
      sortOrder: 'DESC',
    });
  });

  it('sends the number and the volume together', () => {
    expect(queryOf(parse('number=12&volume=2'))).toMatchObject({
      number: '12',
      volume: '2',
    });
  });

  it('sends the manga name, the search and the sorting together', () => {
    expect(
      queryOf(parse('mangaName=one&search=arc&sortBy=views&sortOrder=ASC')),
    ).toMatchObject({
      mangaName: 'one',
      search: 'arc',
      sortBy: 'views',
      sortOrder: 'ASC',
    });
  });

  it('does not send the username with mine, which already decides whose chapters these are', () => {
    const query = queryOf(parse('mine=true&username=ali'));

    expect(query.mine).toBe('true');
    expect(query).not.toHaveProperty('username');
  });

  it('sends the username without mine', () => {
    expect(queryOf(parse('username=ali')).username).toBe('ali');
  });

  it('leaves out a search shorter than two characters', () => {
    expect(queryOf(parse('search=a'))).not.toHaveProperty('search');
  });
});

describe('countActiveChapterFilters', () => {
  it('counts none for the defaults', () => {
    expect(countActiveChapterFilters(parse())).toBe(0);
  });

  it('counts the search, the filters and mine, but not the sorting or the page', () => {
    expect(
      countActiveChapterFilters(
        parse('page=2&sortBy=views&search=arc&number=3&volume=1&mine=false'),
      ),
    ).toBe(4);
  });
});
