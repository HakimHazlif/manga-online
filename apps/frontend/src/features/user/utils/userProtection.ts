import { USER_PERMISSIONS } from '../constants/userPermissions';
import { ManagedUser } from '@manga-online/contracts';

export type ModerationRights = {
  canChangeStatus: boolean;
  canDelete: boolean;
};

/** The server compares case-insensitively; so does the UI. */
export const isAdminUser = (user: Pick<ManagedUser, 'role'>): boolean =>
  user.role.name.toUpperCase() === 'ADMIN';

/**
 * Whether the dashboard may offer moderation actions on `user`. The server
 * enforces the same rules: an ADMIN and the signed-in user are never targets.
 */
export const isModeratable = (
  user: Pick<ManagedUser, 'id' | 'role'>,
  currentUserId: string,
): boolean => !isAdminUser(user) && user.id !== currentUserId;

/**
 * The actions to offer on one row. A right is granted only when the user holds
 * its own permission AND the target can be moderated at all: no permission,
 * however powerful, unlocks an ADMIN or the signed-in user's own row.
 */
export const getModerationRights = (
  user: Pick<ManagedUser, 'id' | 'role'>,
  currentUserId: string,
  permissions: ReadonlySet<string>,
): ModerationRights => {
  const moderatable = isModeratable(user, currentUserId);

  return {
    canChangeStatus:
      moderatable && permissions.has(USER_PERMISSIONS.changeStatus),
    canDelete: moderatable && permissions.has(USER_PERMISSIONS.delete),
  };
};
