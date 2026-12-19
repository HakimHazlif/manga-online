'use client';

import { MANGA_CHAPTERS_FIELDS } from '@/features/chapter/components/ChapterListControls';
import ChapterManagementPanel from '@/features/chapter/components/ChapterManagementPanel';
import { useChapterListParams } from '@/features/chapter/hooks/useChapterListParams';
import { useManagedMangaChapters } from '@/features/chapter/hooks/useMyChapters';

/**
 * Every chapter of one manga, whoever created it. It is the same panel as
 * `/dashboard/chapters`; only the data source and the offered filters differ
 * (no manga name: the route fixes the manga; "mine" instead).
 */
const MangaChaptersSection = ({ mangaId }: { mangaId: string }) => {
  const { params } = useChapterListParams();
  const query = useManagedMangaChapters(mangaId, params);

  return (
    <ChapterManagementPanel
      title="الفصول"
      description="جميع فصول هذه المانجا، مهما كان من أضافها"
      query={query}
      fields={MANGA_CHAPTERS_FIELDS}
    />
  );
};

export default MangaChaptersSection;
