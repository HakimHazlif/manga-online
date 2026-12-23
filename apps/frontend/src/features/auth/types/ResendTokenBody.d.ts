export type ResendTokenBody = {
  email: string;
  newEmail?: string;
  process: EmailConfirmationTypes;
};
