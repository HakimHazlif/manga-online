'use client';

import { useMangaSearchResults } from '@/features/manga/hooks/useMangaSearchResults';
import { Manga } from '@/features/manga/types/manga';
import { useAppSelector } from '@/hooks/globalState.hook';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { user } from '@/store/slices/user.slice';
import { useFormikContext } from 'formik';
import { useId, useState } from 'react';
import { LuSearch, LuX } from 'react-icons/lu';
import { ChapterFormData } from '../schema/chapter.schema';

type MangaPickerProps = {
  /** Without it, only the user's own manga can be picked. */
  canAddToAnyManga: boolean;
};

const MangaPicker = ({ canAddToAnyManga }: MangaPickerProps) => {
  const inputId = useId();
  const listId = useId();
  const { id: userId } = useAppSelector(user);
  const { errors, touched, setFieldValue, setFieldTouched } =
    useFormikContext<ChapterFormData>();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Pick<Manga, 'id' | 'name'> | null>(
    null,
  );
  const debouncedQuery = useDebouncedValue(query.trim());
  const { data, isFetching, isError } = useMangaSearchResults(debouncedQuery);

  const results = (data?.data ?? []).filter(
    (manga) => canAddToAnyManga || manga.userId === userId,
  );
  const error = touched.mangaId ? errors.mangaId : undefined;
  const showResults = !selected && debouncedQuery.length > 1;

  const select = (manga: Manga | null) => {
    setSelected(manga);
    setQuery('');
    setFieldValue('mangaId', manga?.id ?? '');
  };

  const renderResults = () => {
    if (isFetching && results.length === 0)
      return <p className="p-3 text-sm text-color-4">جار البحث...</p>;
    if (isError)
      return <p className="p-3 text-sm text-red-600">تعذر البحث عن المانجا</p>;
    if (results.length === 0)
      return <p className="p-3 text-sm text-color-4">لا توجد نتائج</p>;

    return (
      <ul id={listId} aria-label="نتائج البحث">
        {results.map((manga) => (
          <li key={manga.id}>
            <button
              type="button"
              onClick={() => select(manga)}
              className="block w-full cursor-pointer truncate px-3 py-2 text-start hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-0"
            >
              <bdi>{manga.name}</bdi>
            </button>
          </li>
        ))}
      </ul>
    );
  };

  if (selected)
    return (
      <div>
        <p className="block text-sm font-medium text-color-2">المانجا</p>
        <div className="mt-1 flex items-center justify-between gap-2 rounded-md border border-color-5 px-3 py-1">
          <span className="truncate font-semibold">
            <bdi>{selected.name}</bdi>
          </span>
          <button
            type="button"
            onClick={() => select(null)}
            aria-label="تغيير المانجا"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-color-3 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary-400"
          >
            <LuX aria-hidden="true" />
          </button>
        </div>
      </div>
    );

  return (
    <div>
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-color-2"
      >
        المانجا
      </label>
      <div
        className={`mt-1 flex items-center gap-2 rounded-md border px-3 ${
          error ? 'border-red-500' : 'border-color-5'
        }`}
      >
        <LuSearch className="shrink-0 text-color-3" aria-hidden="true" />
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onBlur={() => setFieldTouched('mangaId', true)}
          placeholder={
            canAddToAnyManga ? 'ابحث عن مانجا' : 'ابحث في المانجا الخاصة بك'
          }
          aria-controls={showResults ? listId : undefined}
          aria-invalid={!!error}
          autoComplete="off"
          className="block w-full py-2.5 outline-0 sm:text-base"
        />
      </div>

      {showResults && (
        <div
          className="mt-1 max-h-56 overflow-y-auto rounded-md border border-color-6/30 bg-surface-1"
          aria-live="polite"
        >
          {renderResults()}
        </div>
      )}

      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default MangaPicker;
