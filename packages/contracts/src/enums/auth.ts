export const EmailConfirmationTypes = {
  SIGNUP: 'confirm-signup',
  UPDATE_EMAIL: 'confirm-update-email'
} as const
export type EmailConfirmationTypes =
  (typeof EmailConfirmationTypes)[keyof typeof EmailConfirmationTypes]
