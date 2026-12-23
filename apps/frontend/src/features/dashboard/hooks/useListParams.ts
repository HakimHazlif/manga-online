'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/**
 * The filters, the search and the sorting of a dashboard list live in the
 * URL, so a filtered list can be shared, reloaded and reached with the back
 * button. `keys` are the URL params this list owns; `page` is left to the
 * pagination, but it goes back to the first page whenever a filter changes.
 */
export const useListParams = <K extends string>(keys: readonly K[]) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const update = (changes: Partial<Record<K, string>>) => {
    const next = new URLSearchParams(searchParams.toString());

    Object.entries<string | undefined>(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    next.delete('page');

    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  const reset = () =>
    update(Object.fromEntries(keys.map((key) => [key, ''])) as never);

  return { searchParams, update, reset };
};
