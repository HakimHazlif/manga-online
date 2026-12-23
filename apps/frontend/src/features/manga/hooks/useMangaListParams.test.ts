import { act, renderHook } from '@testing-library/react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useMangaListParams } from './useMangaListParams';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  usePathname: jest.fn(),
  useSearchParams: jest.fn(),
}));

const replace = jest.fn();

const setup = (query = '') => {
  (useRouter as jest.Mock).mockReturnValue({ replace });
  (usePathname as jest.Mock).mockReturnValue('/dashboard/manga');
  (useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams(query));
  return renderHook(() => useMangaListParams());
};

describe('useMangaListParams', () => {
  beforeEach(() => replace.mockReset());

  it('reads the list state from the URL', () => {
    const { result } = setup('author=oda&page=2');

    expect(result.current.params).toMatchObject({ page: 2, author: 'oda' });
    expect(result.current.activeCount).toBeGreaterThan(0);
  });

  it('has no active filters on a clean URL', () => {
    expect(setup().result.current.activeCount).toBe(0);
  });

  it('writes a change to the URL, dropping the page', () => {
    const { result } = setup('page=3');

    act(() => result.current.update({ author: 'oda' }));

    const url = replace.mock.calls[0][0] as string;
    expect(url).toContain('author=oda');
    expect(url).not.toContain('page=');
  });
});
