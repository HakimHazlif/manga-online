import { EmailConfirmationTypes } from '@manga-online/contracts';

export type ResendTokenBody = {
  email: string;
  newEmail?: string;
  process: EmailConfirmationTypes;
};
