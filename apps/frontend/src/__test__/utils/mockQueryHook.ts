type QueryHook = (...args: never[]) => unknown;

/**
 * Makes a mocked data hook return a query-like result.
 *
 * Dashboard components read only a few fields of a TanStack Query result
 * (`data`, `isLoading`, `isError`, `refetch`, `isAllowed`), so tests pass just
 * those fields instead of building a full `UseQueryResult`. The cast is
 * limited to this helper.
 */
export function mockQueryHook<H extends QueryHook>(
  hook: H,
  result: Partial<ReturnType<H>> = {},
) {
  const refetch = jest.fn();

  jest.mocked(hook).mockReturnValue({
    isLoading: false,
    isError: false,
    refetch,
    ...result,
  } as unknown as ReturnType<H>);

  return { refetch };
}
