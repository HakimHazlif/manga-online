import { MetadataType } from './Metadata';

export interface ApiResponse<T> {
  status: ApiResponseStatus;
  data: T;
  metadata?: MetadataType;
  message?: string;
}

export type ErrorsTypes = 'default' | 'notFound/Next' | 'silent';

export type FetchArguments = {
  options?: RequestInit;
  defaultErrorMsg?: string;
  errorType?: ErrorsTypes;
};
