import { Manga } from '../types/manga';

/**
 * What the user may do with one manga. Update and delete are judged apart:
 * an "any" permission covers every manga; the plain one only the manga the
 * user created. The backend checks the same rules on every request.
 */
export const getMangaPermissions = (
  permissions: ReadonlySet<string>,
  manga: Pick<Manga, 'userId'>,
  userId: string | undefined,
) => {
  const isOwner = Boolean(userId) && manga.userId === userId;

  return {
    canEdit:
      permissions.has('edit_any_manga') ||
      (permissions.has('edit_manga') && isOwner),
    canDelete:
      permissions.has('delete_any_manga') ||
      (permissions.has('delete_manga') && isOwner),
  };
};
