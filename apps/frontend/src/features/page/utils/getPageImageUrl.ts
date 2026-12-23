export function getPageImageURL(
  slug: string,
  chapterSlug: string,
  pageSlug: string,
): string {
  return `${process.env.SITE_URL}/uploads/manga/${slug}/chapters/${chapterSlug}/${pageSlug}`;
}

/**
 * A stored page served by the backend (`public/img/manga/...`), through the
 * `/img/*` rewrite in next.config. Used where freshly uploaded pages must show.
 */
export function getStoredPageImageURL(
  mangaSlug: string,
  chapterSlug: string,
  image: string,
): string {
  return `/img/manga/${mangaSlug}/${chapterSlug}/${image}`;
}
