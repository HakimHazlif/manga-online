import { ApiResponseStatus } from '@manga-online/contracts';

export type ErrorsTypes = 'default' | 'notFound/Next' | 'silent';

export type FetchArguments = {
  options?: RequestInit;
  defaultErrorMsg?: string;
  errorType?: ErrorsTypes;
};
