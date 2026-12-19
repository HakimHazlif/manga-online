'use client';

import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { useChapterListParams } from '../hooks/useChapterListParams';
import ListControls from '@/features/dashboard/components/listControls/ListControls';
import DebouncedInput from '@/features/dashboard/components/listControls/DebouncedInput';
import SelectField from '@/features/dashboard/components/listControls/SelectField';
import SortControl from '@/features/dashboard/components/listControls/SortControl';
import { CHAPTER_SORT_OPTIONS } from '../utils/chapterListParams';

/** The optional fields of the chapter controls; search and sorting are always there. */
export type ChapterFilterField = 'number' | 'volume' | 'mangaName' | 'mine';

/** Both chapter lists filter by number and volume; the page adds what fits it. */
export const CHAPTERS_PAGE_FIELDS: readonly ChapterFilterField[] = [
  'number',
  'volume',
  'mangaName',
];
export const MANGA_CHAPTERS_FIELDS: readonly ChapterFilterField[] = [
  'number',
  'volume',
  'mine',
];

const MINE_OPTIONS = [
  { value: 'true', label: 'فصولي' },
  { value: 'false', label: 'فصول الآخرين' },
];

type ChapterListControlsProps = {
  /** Which optional fields this list offers. */
  fields: readonly ChapterFilterField[];
};

/**
 * Search, filters and sorting of a chapter list. Used by `/dashboard/chapters`
 * and by a manga's page, which differ only in `fields` (the manga's page has
 * no manga name, because the route already fixes the manga). The creator
 * filter belongs to the permission, not to the page.
 */
const ChapterListControls = ({ fields }: ChapterListControlsProps) => {
  const { params, activeCount, update, reset } = useChapterListParams();
  const { permissions } = usePermissions();

  const has = (field: ChapterFilterField) => fields.includes(field);
  const canFilterByCreator =
    permissions.has('edit_any_chapter') ||
    permissions.has('delete_any_chapter');

  return (
    <ListControls
      label="بحث وتصفية الفصول"
      activeCount={activeCount}
      onReset={reset}
    >
      <DebouncedInput
        id="chapter-search"
        type="search"
        label="بحث"
        placeholder="اسم الفصل أو رابطه"
        value={params.search}
        onCommit={(search) => update({ search })}
      />
      {has('mangaName') && (
        <DebouncedInput
          id="chapter-manga"
          label="اسم المانجا"
          value={params.mangaName}
          onCommit={(mangaName) => update({ mangaName })}
        />
      )}
      {has('number') && (
        <DebouncedInput
          id="chapter-number"
          label="رقم الفصل"
          inputMode="decimal"
          value={params.number}
          onCommit={(number) => update({ number })}
        />
      )}
      {has('volume') && (
        <DebouncedInput
          id="chapter-volume"
          label="المجلد (اختياري)"
          inputMode="numeric"
          value={params.volume}
          onCommit={(volume) => update({ volume })}
        />
      )}
      {has('mine') && (
        <SelectField
          id="chapter-mine"
          label="صاحب الفصل"
          value={params.mine}
          options={MINE_OPTIONS}
          onChange={(mine) => update({ mine })}
        />
      )}
      {canFilterByCreator && (
        <DebouncedInput
          id="chapter-user"
          label="المستخدم"
          placeholder="اسم المستخدم"
          value={params.username}
          // `mine` already decides whose chapters are listed.
          disabled={Boolean(params.mine)}
          onCommit={(username) => update({ username })}
        />
      )}
      <SortControl
        id="chapter-sort"
        options={CHAPTER_SORT_OPTIONS}
        sortBy={params.sortBy}
        sortOrder={params.sortOrder}
        onChange={(sortBy, sortOrder) => update({ sortBy, sortOrder })}
      />
    </ListControls>
  );
};

export default ChapterListControls;
