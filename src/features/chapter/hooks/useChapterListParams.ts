'use client';

import { useListParams } from '@/features/dashboard/hooks/useListParams';
import { useMemo } from 'react';
import {
  CHAPTER_PARAM_KEYS,
  countActiveChapterFilters,
  parseChapterListParams,
} from '../utils/chapterListParams';

/**
 * The state of a chapter list (page, filters, search, sorting), kept in the
 * URL. `/dashboard/chapters` and a manga's page read it the same way.
 */
export const useChapterListParams = () => {
  const { searchParams, update, reset } = useListParams(CHAPTER_PARAM_KEYS);

  const params = useMemo(
    () => parseChapterListParams(searchParams),
    [searchParams],
  );

  return {
    params,
    activeCount: countActiveChapterFilters(params),
    update,
    reset,
  };
};
