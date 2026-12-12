/**
 * The three users-dashboard rights. They are independent: seeing the list,
 * changing a status and deleting a user are never implied by one another.
 */
export const USER_PERMISSIONS = {
  view: 'view_users',
  changeStatus: 'edit_users',
  delete: 'delete_users',
} as const;
