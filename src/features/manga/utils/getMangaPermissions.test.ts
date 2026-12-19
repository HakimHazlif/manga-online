import { getMangaPermissions } from './getMangaPermissions';

const ME = 'user-1';
const mine = { userId: ME };
const theirs = { userId: 'user-2' };

const of = (
  permissions: string[],
  manga = mine,
  userId: string | undefined = ME,
) => getMangaPermissions(new Set(permissions), manga, userId);

describe('getMangaPermissions', () => {
  it('allows nothing without a permission', () => {
    expect(of([])).toEqual({ canEdit: false, canDelete: false });
  });

  it('lets edit_manga edit the own manga only', () => {
    expect(of(['edit_manga'], mine)).toEqual({
      canEdit: true,
      canDelete: false,
    });
    expect(of(['edit_manga'], theirs)).toEqual({
      canEdit: false,
      canDelete: false,
    });
  });

  it('lets delete_manga delete the own manga only', () => {
    expect(of(['delete_manga'], mine)).toEqual({
      canEdit: false,
      canDelete: true,
    });
    expect(of(['delete_manga'], theirs).canDelete).toBe(false);
  });

  it('lets edit_any_manga edit any manga, but not delete it', () => {
    expect(of(['edit_any_manga'], theirs)).toEqual({
      canEdit: true,
      canDelete: false,
    });
  });

  it('lets delete_any_manga delete any manga, but not edit it', () => {
    expect(of(['delete_any_manga'], theirs)).toEqual({
      canEdit: false,
      canDelete: true,
    });
  });

  it('judges the two actions apart when the permissions differ', () => {
    const permissions = ['edit_manga', 'delete_any_manga'];

    expect(of(permissions, theirs)).toEqual({
      canEdit: false,
      canDelete: true,
    });
    expect(of(permissions, mine)).toEqual({ canEdit: true, canDelete: true });
  });

  it('does not take manage_manga or manage_hot_manga for a right to edit or delete', () => {
    expect(of(['manage_manga', 'manage_hot_manga', 'add_manga'])).toEqual({
      canEdit: false,
      canDelete: false,
    });
  });

  it('does not take a manga with no known owner for the own one when the user is unknown', () => {
    expect(
      of(
        ['edit_manga', 'delete_manga'],
        { userId: undefined as never },
        undefined,
      ),
    ).toEqual({ canEdit: false, canDelete: false });
  });
});
