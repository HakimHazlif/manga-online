import { renderHook } from '@testing-library/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useListParams } from './useListParams';

jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
  usePathname: jest.fn(),
  useRouter: jest.fn(),
}));

const replace = jest.fn();
const KEYS = ['search', 'author', 'sortBy'] as const;

const setup = (query = '') => {
  (useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams(query));
  (usePathname as jest.Mock).mockReturnValue('/dashboard/manga');
  (useRouter as jest.Mock).mockReturnValue({ replace });

  return renderHook(() => useListParams(KEYS)).result.current;
};

describe('useListParams', () => {
  beforeEach(() => replace.mockClear());

  it('writes a filter into the address, without scrolling to the top', () => {
    setup().update({ author: 'Oda' });

    expect(replace).toHaveBeenCalledWith('/dashboard/manga?author=Oda', {
      scroll: false,
    });
  });

  it('keeps the other params of the address', () => {
    setup('search=one&other=x').update({ author: 'Oda' });

    const [url] = replace.mock.calls[0];
    const query = new URLSearchParams(url.split('?')[1]);
    expect(Object.fromEntries(query)).toEqual({
      search: 'one',
      other: 'x',
      author: 'Oda',
    });
  });

  it('goes back to the first page when a filter changes', () => {
    setup('page=4&search=one').update({ author: 'Oda' });

    expect(replace.mock.calls[0][0]).not.toMatch(/page=/);
  });

  it('removes a param when its new value is empty', () => {
    setup('search=one&author=Oda').update({ author: '' });

    expect(replace.mock.calls[0][0]).toBe('/dashboard/manga?search=one');
  });

  it('goes to the bare path when no param is left', () => {
    setup('author=Oda').update({ author: '' });

    expect(replace).toHaveBeenCalledWith('/dashboard/manga', { scroll: false });
  });

  it('changes several params in one navigation', () => {
    setup().update({ sortBy: 'views', author: 'Oda' });

    expect(replace).toHaveBeenCalledTimes(1);
  });

  it('resets every param it owns and the page, and nothing else', () => {
    setup('page=3&search=one&author=Oda&sortBy=views&other=x').reset();

    expect(replace).toHaveBeenCalledWith('/dashboard/manga?other=x', {
      scroll: false,
    });
  });
});
