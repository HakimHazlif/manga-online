/** `null` clears an optional field. */
export type UpdateChapterBody = {
  slug?: string
  number?: number
  name?: string | null
  volume?: number | null
}

/**
 * One entry per page, in reading order. `id` keeps an existing page;
 * `upload` points into the uploaded `images` files by index.
 */
export type PageOrderEntry = { id: string } | { upload: number }
