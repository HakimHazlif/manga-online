import { USER_PERMISSIONS } from '../constants/userPermissions';
import {
  getModerationRights,
  isAdminUser,
  isModeratable,
} from './userProtection';

const target = (id: string, roleName: string) => ({
  id,
  role: { id: `role-${roleName}`, name: roleName },
});

const ME = 'me';
const ALL = new Set<string>(Object.values(USER_PERMISSIONS));

describe('isAdminUser', () => {
  test.each(['ADMIN', 'Admin', 'admin', 'aDmIn'])(
    'treats the role "%s" as an admin, whatever its case',
    (name) => {
      expect(isAdminUser(target('u', name))).toBe(true);
    },
  );

  // The server compares the whole name: a role that merely contains the word
  // is not the protected role, and must stay manageable.
  test.each(['USER', 'MODERATOR', 'ADMINISTRATOR', 'SUPERADMIN', 'ADMIN '])(
    'does not treat the role "%s" as an admin',
    (name) => {
      expect(isAdminUser(target('u', name))).toBe(false);
    },
  );
});

describe('isModeratable', () => {
  test('refuses an admin, even when the signed-in user is someone else', () => {
    expect(isModeratable(target('u', 'ADMIN'), ME)).toBe(false);
  });

  test('refuses the signed-in user own row', () => {
    expect(isModeratable(target(ME, 'USER'), ME)).toBe(false);
  });

  test('accepts another regular user', () => {
    expect(isModeratable(target('u', 'USER'), ME)).toBe(true);
  });

  test('refuses an admin who is also the signed-in user', () => {
    expect(isModeratable(target(ME, 'ADMIN'), ME)).toBe(false);
  });

  test('does not confuse a user with an empty id for the signed-in user', () => {
    // The session may not be loaded yet: currentUserId is ''. A real row
    // always has an id, so it is never mistaken for "me".
    expect(isModeratable(target('u', 'USER'), '')).toBe(true);
  });
});

describe('getModerationRights', () => {
  const regular = target('u', 'USER');

  describe('the two rights are independent', () => {
    test('no permission grants nothing', () => {
      expect(getModerationRights(regular, ME, new Set())).toEqual({
        canChangeStatus: false,
        canDelete: false,
      });
    });

    test('view_users alone grants nothing', () => {
      const rights = getModerationRights(
        regular,
        ME,
        new Set([USER_PERMISSIONS.view]),
      );

      expect(rights).toEqual({ canChangeStatus: false, canDelete: false });
    });

    test('edit_users grants the status change only', () => {
      const rights = getModerationRights(
        regular,
        ME,
        new Set([USER_PERMISSIONS.changeStatus]),
      );

      expect(rights).toEqual({ canChangeStatus: true, canDelete: false });
    });

    test('delete_users grants the deletion only', () => {
      const rights = getModerationRights(
        regular,
        ME,
        new Set([USER_PERMISSIONS.delete]),
      );

      expect(rights).toEqual({ canChangeStatus: false, canDelete: true });
    });

    test('both permissions grant both rights', () => {
      expect(getModerationRights(regular, ME, ALL)).toEqual({
        canChangeStatus: true,
        canDelete: true,
      });
    });

    test('unrelated permissions grant nothing', () => {
      const rights = getModerationRights(
        regular,
        ME,
        new Set(['manage_manga', 'edit_any_chapter', 'delete_comment']),
      );

      expect(rights).toEqual({ canChangeStatus: false, canDelete: false });
    });
  });

  describe('the protected targets', () => {
    test.each(['ADMIN', 'Admin', 'admin'])(
      'an "%s" gets no right, whatever the permissions',
      (name) => {
        expect(getModerationRights(target('a', name), ME, ALL)).toEqual({
          canChangeStatus: false,
          canDelete: false,
        });
      },
    );

    test('the signed-in user gets no right on their own row', () => {
      expect(getModerationRights(target(ME, 'USER'), ME, ALL)).toEqual({
        canChangeStatus: false,
        canDelete: false,
      });
    });
  });

  test('does not mutate the permission set', () => {
    const permissions = new Set<string>([USER_PERMISSIONS.delete]);

    getModerationRights(regular, ME, permissions);

    expect([...permissions]).toEqual([USER_PERMISSIONS.delete]);
  });
});
