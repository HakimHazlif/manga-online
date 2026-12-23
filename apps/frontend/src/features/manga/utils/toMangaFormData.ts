import { UpdateMangaPayload } from '../types/manga';

/**
 * Builds the multipart body of the manga form. `undefined` fields are left
 * out; an empty string is sent as is (the backend reads it as "clear").
 */
export const toMangaFormData = ({
  cover,
  removeCover,
  categoryIds,
  ...fields
}: UpdateMangaPayload): FormData => {
  const body = new FormData();

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined) body.append(key, String(value));
  });

  // One JSON field, so an empty list can be sent (it clears the categories).
  if (categoryIds !== undefined)
    body.append('categoryIds', JSON.stringify(categoryIds));

  if (cover) body.append('cover', cover);
  else if (removeCover) body.append('cover', 'false');

  return body;
};
