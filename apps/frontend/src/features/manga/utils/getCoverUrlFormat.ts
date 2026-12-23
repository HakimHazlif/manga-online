/**
 * The cover of a manga: one WebP file served by the backend through the
 * `/img/*` rewrite in next.config. Covers uploaded before WebP covers have no
 * file there; the backend redirects them to the legacy host.
 */
export function getCoverUrlFormat(slug: string): string {
  return `/img/manga/${slug}/cover.webp`;
  return `https://onma.me/uploads/manga/${slug}/cover/cover_250x350.jpg`;
}
