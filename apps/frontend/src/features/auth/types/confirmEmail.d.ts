import { EmailConfirmationTypes } from '../enums/emailConfirmationTypes';

export type ConfirmEmailArgs = {
  token: string;
  process: EmailConfirmationTypes;
};
