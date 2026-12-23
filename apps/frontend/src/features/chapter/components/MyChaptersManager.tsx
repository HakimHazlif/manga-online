'use client';

import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { useMyChapters } from '../hooks/useMyChapters';
import ChapterManagementPanel from './ChapterManagementPanel';
import { CHAPTERS_PAGE_FIELDS } from './ChapterListControls';
import { useChapterListParams } from '../hooks/useChapterListParams';

/** `/dashboard/chapters`: the chapters the user manages, or all of them for an "any" permission. */
const MyChaptersManager = () => {
  const { params } = useChapterListParams();
  const { permissions } = usePermissions();
  const query = useMyChapters(params);

  // Any of these lets the backend list every chapter, not only the user's.
  const seesAll =
    permissions.has('add_chapter_to_any_manga') ||
    permissions.has('edit_any_chapter') ||
    permissions.has('delete_any_chapter');

  return (
    <ChapterManagementPanel
      title={seesAll ? 'الفصول' : 'فصولي'}
      description={
        seesAll ? 'جميع فصول الموقع' : 'الفصول التي أضفتها إلى الموقع'
      }
      query={query}
      fields={CHAPTERS_PAGE_FIELDS}
      allowCreate
    />
  );
};

export default MyChaptersManager;
