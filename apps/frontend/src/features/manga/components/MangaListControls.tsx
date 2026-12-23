'use client';

import DebouncedInput from '@/features/dashboard/components/listControls/DebouncedInput';
import ListControls from '@/features/dashboard/components/listControls/ListControls';
import SelectField from '@/features/dashboard/components/listControls/SelectField';
import SortControl from '@/features/dashboard/components/listControls/SortControl';
import { useMangaStatuses } from '@/features/dashboard/hooks/useMangaStatuses';
import { useComictypes } from '@/features/comictype/hooks/useComictypes';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { useMangaListParams } from '../hooks/useMangaListParams';
import { MANGA_SORT_OPTIONS } from '../utils/mangaListParams';

/**
 * Search, filters and sorting of `/dashboard/manga`. The state lives in the
 * URL, so they work together with each other and with the pagination.
 * The creator filter is for users who may manage manga of other users.
 */
const MangaListControls = () => {
  const { params, activeCount, update, reset } = useMangaListParams();
  const { permissions } = usePermissions();
  const { data: statuses = [] } = useMangaStatuses();
  const { data: types = [] } = useComictypes();

  const canFilterByCreator =
    permissions.has('edit_any_manga') || permissions.has('delete_any_manga');

  return (
    <ListControls
      label="بحث وتصفية المانجا"
      activeCount={activeCount}
      onReset={reset}
    >
      <DebouncedInput
        id="manga-search"
        type="search"
        label="بحث"
        placeholder="الاسم أو الرابط أو الأسماء الأخرى"
        value={params.search}
        onCommit={(search) => update({ search })}
      />
      <SelectField
        id="manga-status"
        label="الحالة"
        value={params.statusId}
        options={statuses.map(({ id, label }) => ({ value: id, label }))}
        onChange={(statusId) => update({ statusId })}
      />
      <SelectField
        id="manga-type"
        label="النوع"
        value={params.typeId}
        options={types.map(({ id, label }) => ({ value: id, label }))}
        onChange={(typeId) => update({ typeId })}
      />
      <DebouncedInput
        id="manga-author"
        label="المؤلف"
        value={params.author}
        onCommit={(author) => update({ author })}
      />
      <DebouncedInput
        id="manga-artist"
        label="الرسام"
        value={params.artist}
        onCommit={(artist) => update({ artist })}
      />
      {canFilterByCreator && (
        <DebouncedInput
          id="manga-user"
          label="المستخدم"
          placeholder="اسم المستخدم"
          value={params.username}
          onCommit={(username) => update({ username })}
        />
      )}
      <SortControl
        id="manga-sort"
        options={MANGA_SORT_OPTIONS}
        sortBy={params.sortBy}
        sortOrder={params.sortOrder}
        onChange={(sortBy, sortOrder) => update({ sortBy, sortOrder })}
      />
    </ListControls>
  );
};

export default MangaListControls;
