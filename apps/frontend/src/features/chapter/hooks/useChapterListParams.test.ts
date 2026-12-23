import { act, renderHook } from '@testing-library/react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useChapterListParams } from './useChapterListParams';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  usePathname: jest.fn(),
  useSearchParams: jest.fn(),
}));

const replace = jest.fn();

const setup = (query = '') => {
  (useRouter as jest.Mock).mockReturnValue({ replace });
  (usePathname as jest.Mock).mockReturnValue('/dashboard/chapters');
  (useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams(query));
  return renderHook(() => useChapterListParams());
};

describe('useChapterListParams', () => {
  beforeEach(() => replace.mockReset());

  it('reads the list state from the URL and counts the active filters', () => {
    const { result } = setup('number=4&mine=true&page=2');

    expect(result.current.params).toMatchObject({ page: 2, number: '4' });
    expect(result.current.activeCount).toBeGreaterThan(0);
  });

  it('writes a change to the URL and goes back to the first page', () => {
    const { result } = setup('page=3&number=4');

    act(() => result.current.update({ number: '5' }));

    const url = replace.mock.calls[0][0] as string;
    expect(url).toContain('number=5');
    expect(url).not.toContain('page=');
  });
});
