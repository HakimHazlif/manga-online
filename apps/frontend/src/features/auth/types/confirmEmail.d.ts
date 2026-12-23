import { EmailConfirmationTypes } from '@manga-online/contracts';

export type ConfirmEmailArgs = {
  token: string;
  process: EmailConfirmationTypes;
};
