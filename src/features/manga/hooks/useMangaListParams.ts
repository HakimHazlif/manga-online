'use client';

import { useListParams } from '@/features/dashboard/hooks/useListParams';
import { useMemo } from 'react';
import {
  MANGA_PARAM_KEYS,
  countActiveMangaFilters,
  parseMangaListParams,
} from '../utils/mangaListParams';

/** The state of the manga list (page, filters, search, sorting), kept in the URL. */
export const useMangaListParams = () => {
  const { searchParams, update, reset } = useListParams(MANGA_PARAM_KEYS);

  const params = useMemo(
    () => parseMangaListParams(searchParams),
    [searchParams],
  );

  return {
    params,
    activeCount: countActiveMangaFilters(params),
    update,
    reset,
  };
};
