'use client';

import Spinner from '@/components/ui/loading/Spinner';
import Skeleton from '@/components/ui/loading/Skeleton';
import DashboardPanel from '@/features/dashboard/components/dashboardPanel';
import PanelMessage from '@/features/dashboard/components/PanelMessage';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useCallback, useRef, useState } from 'react';
import {
  LuFlame,
  LuFlameKindling,
  LuPlus,
  LuSearch,
  LuX,
} from 'react-icons/lu';
import { useHotManga } from '../hooks/useHotManga';
import { HotToggleManga, useHotMangaToggle } from '../hooks/useHotMangaToggle';
import { useMangaSearchResults } from '../hooks/useMangaSearchResults';
import { usePopularManga } from '../hooks/usePopularManga';
import { Manga } from '../types/manga';
import UndoRemovalNotice from '@/components/ui/popups/UndoRemovalNotice';

/** Fewer letters than this do not search; the popular list is shown instead. */
export const MIN_SEARCH_LENGTH = 2;
export const UNDO_WAIT_MS = 7_000;

type RemovedManga = { manga: HotToggleManga; removedAt: number };

type HotRowProps = {
  manga: Manga;
  isHot: boolean;
  isPending: boolean;
  onToggle: () => void;
};

const HotRow = ({ manga, isHot, isPending, onToggle }: HotRowProps) => {
  const Icon = isHot ? LuFlameKindling : LuPlus;
  const label = isHot ? 'إزالة' : 'إضافة';

  return (
    <li className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-hover">
      <span className="min-w-0 flex-1 truncate font-semibold">
        <bdi>{manga.name}</bdi>
      </span>
      <button
        type="button"
        onClick={onToggle}
        disabled={isPending}
        aria-label={`${label} ${manga.name} ${isHot ? 'من' : 'إلى'} الساخنة`}
        className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 max-w-20 w-16 min-w-14 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary-400 disabled:cursor-wait ${isHot ? 'bg-surface-2 hover:bg-surface-3' : 'bg-primary-500 text-white hover:bg-primary-600'}`}
      >
        {isPending ? (
          <Spinner size={16} color="" />
        ) : (
          <Icon aria-hidden="true" />
        )}
        {label}
      </button>
    </li>
  );
};

const RowsSkeleton = ({ label }: { label: string }) => (
  <div className="space-y-3" role="status" aria-label={label}>
    {[0, 1, 2, 3, 4].map((row) => (
      <Skeleton
        key={row}
        width="w-full"
        height="h-11"
        className="opacity-40 motion-reduce:animate-none"
      />
    ))}
  </div>
);

const HotMangaManager = () => {
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  // Only the last removed manga can be undone; a new removal replaces it.
  const [removed, setRemoved] = useState<RemovedManga | null>(null);

  const term = query.trim();
  const debouncedTerm = useDebouncedValue(term);
  const isSearching = term.length >= MIN_SEARCH_LENGTH;

  const hot = useHotManga();
  const popular = usePopularManga();
  const search = useMangaSearchResults(debouncedTerm);
  const { toggle, pendingIds } = useHotMangaToggle({
    onToggled: (manga, isNowHot) =>
      setRemoved((current) => {
        if (!isNowHot) return { manga, removedAt: Date.now() };
        // Added again, by the undo button or from a list: nothing to undo.
        return current?.manga.id === manga.id ? null : current;
      }),
  });

  const dismissUndo = useCallback(() => setRemoved(null), []);

  const hotManga = hot.data ?? [];
  const hotIds = new Set(hotManga.map(({ id }) => id));

  const renderRows = (list: Manga[], label: string) => (
    <ul className="space-y-1" aria-label={label}>
      {list.map((manga) => (
        <HotRow
          key={manga.id}
          manga={manga}
          isHot={hotIds.has(manga.id)}
          isPending={pendingIds.has(manga.id)}
          onToggle={() => toggle({ manga, hot: !hotIds.has(manga.id) })}
        />
      ))}
    </ul>
  );

  const renderSearchResults = () => {
    // The input is ahead of the debounced term while the user is typing.
    if (debouncedTerm !== term || search.isLoading)
      return <RowsSkeleton label="جار البحث" />;
    if (search.isError)
      return (
        <PanelMessage
          message="تعذر البحث عن المانجا"
          onRetry={() => search.refetch()}
        />
      );

    const results = search.data?.data ?? [];
    if (results.length === 0) return <PanelMessage message="لا توجد نتائج" />;

    return renderRows(results, 'نتائج البحث');
  };

  const renderPopular = () => {
    if (popular.isLoading) return <RowsSkeleton label="جار التحميل" />;
    if (popular.isError)
      return (
        <PanelMessage
          message="تعذر تحميل المانجا الأكثر شعبية"
          onRetry={() => popular.refetch()}
        />
      );

    const list = popular.data ?? [];

    if (list.length === 0) return <PanelMessage message="لا توجد مانجا بعد" />;

    return renderRows(list, 'المانجا الأكثر شعبية');
  };

  const clearSearch = () => {
    setQuery('');
    searchRef.current?.focus();
  };

  return (
    <div className="grid items-start gap-4 sm:gap-5 xl:grid-cols-2">
      <DashboardPanel
        title="المانجا الساخنة"
        description="العناوين المميزة حالياً"
        Icon={LuFlame}
        isLoading={hot.isLoading}
        isError={hot.isError}
        isEmpty={hotManga.length === 0}
        onRetry={() => hot.refetch()}
      >
        <ul className="space-y-1">
          {hotManga.map((manga) => (
            <HotRow
              key={manga.id}
              manga={manga}
              isHot
              isPending={pendingIds.has(manga.id)}
              onToggle={() => toggle({ manga, hot: false })}
            />
          ))}
        </ul>
      </DashboardPanel>

      <section className="min-w-0 rounded-2xl border border-color-6/20 bg-surface-1 p-4 shadow-md sm:p-5">
        <h2 className="mb-4 text-lg font-bold">إضافة مانجا إلى الساخنة</h2>

        <div role="search" className="mb-4">
          <label htmlFor="hot-manga-search" className="sr-only">
            ابحث عن مانجا
          </label>
          <div className="relative">
            <LuSearch
              aria-hidden="true"
              className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-color-4"
            />
            <input
              ref={searchRef}
              id="hot-manga-search"
              type="text"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم المانجا..."
              aria-describedby="hot-manga-search-hint"
              className="w-full rounded-lg border border-color-5 bg-surface-1 py-2 pe-10 ps-10 focus-visible:outline-2 focus-visible:outline-primary-400"
            />
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="مسح البحث"
                className="absolute inset-e-1 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-color-3 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary-400"
              >
                <LuX aria-hidden="true" />
              </button>
            )}
          </div>
          {/* <p id="hot-manga-search-hint" className="mt-1 text-sm text-color-4">
            {term.length > 0 && !isSearching
              ? `اكتب ${MIN_SEARCH_LENGTH} أحرف على الأقل للبحث`
              : 'يبدأ البحث تلقائياً أثناء الكتابة'}
          </p> */}
        </div>

        <h3 className="mt-4 mb-2 text-sm font-semibold text-color-3">
          {isSearching ? 'نتائج البحث' : 'الأكثر شعبية'}
        </h3>

        {isSearching ? renderSearchResults() : renderPopular()}
      </section>

      {removed && (
        <UndoRemovalNotice
          key={removed.removedAt}
          itemName={removed.manga.name}
          listName="الرائجة"
          removedAt={removed.removedAt}
          durationMs={UNDO_WAIT_MS}
          isPending={pendingIds.has(removed.manga.id)}
          onUndo={() => toggle({ manga: removed.manga, hot: true })}
          onExpire={dismissUndo}
        />
      )}
    </div>
  );
};

export default HotMangaManager;
