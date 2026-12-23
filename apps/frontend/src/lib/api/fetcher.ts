import { PaginationMetadata } from '@manga-online/contracts';
import { notFound } from 'next/navigation';
import { SessionRefresher } from '../session/sessionRefresher';
import { ErrorsTypes, FetchArguments } from '@/types/fetcher';
import { ApiResponseStatus, ApiResponse } from '@manga-online/contracts';

export class Responser {
  public async fetchOne<T>(
    url: string,
    { defaultErrorMsg, errorType, options }: FetchArguments = {
      defaultErrorMsg: 'ثمة خطأ وقع',
      errorType: 'default',
    },
  ): Promise<T> {
    const data = await this.parseFetchData({
      url,
      options,
      defaultErrorMsg,
      errorType,
      isSingle: true,
    });

    return data.data as T;
  }

  public async fetchMany<T>(
    url: string,
    { defaultErrorMsg, errorType, options }: FetchArguments = {
      defaultErrorMsg: 'ثمة خطأ وقع',
      errorType: 'default',
    },
  ): Promise<{ data: T[]; pagination: PaginationMetadata }> {
    const data = await this.parseFetchData<T[]>({
      url,
      options,
      defaultErrorMsg,
      errorType,
      isSingle: false,
    });

    if (!data?.metadata)
      this.handleError(
        'default',
        'يبدو أنك تستخدم الطلب الخطأ. لا وجود لمعلومات "ترقيم الصفحات" في هذه الاستجابة',
      );

    return {
      data: data.data,
      pagination: data.metadata,
    };
  }

  protected async parseFetchData<T>({
    url,
    options,
    defaultErrorMsg = 'ثمة خطأ وقع',
    errorType = 'default',
    isSingle = false,
  }: FetchArguments & { url: string; isSingle?: boolean }): Promise<
    ApiResponse<T>
  > {
    try {
      const opts = this.correctRequetOptions(options);
      const res =
        options?.credentials === 'include'
          ? await this.fetchWithAuth(url, opts)
          : await fetch(url, opts);

      if (res.status === 204) {
        return this.refactorEmptyData(isSingle, ApiResponseStatus.SUCCESS);
      }

      const result: ApiResponse<T> = await res.json();

      if (
        !res.ok ||
        result.status === ApiResponseStatus.FAIL ||
        result.status === ApiResponseStatus.ERROR
      ) {
        if (errorType === 'silent')
          return this.refactorEmptyData(
            isSingle,
            result.status || ApiResponseStatus.FAIL,
          );
        else
          this.handleError(
            errorType ?? 'default',
            result.message || defaultErrorMsg,
          );
      }

      return result;
    } catch (err) {
      if (errorType === 'silent')
        return this.refactorEmptyData(isSingle, ApiResponseStatus.ERROR);

      this.handleError(errorType ?? 'default', defaultErrorMsg, err);
    }
  }

  private async fetchWithAuth(
    url: string,
    options: RequestInit = {},
  ): Promise<Response> {
    const res = await fetch(url, options);

    if (res.status !== 401) {
      return res;
    }

    const refresher = new SessionRefresher();
    const refreshResult = await refresher.refreshOnce();

    if (refreshResult === 'expired') {
      // TODO: call clear user state here
      return res;
    }

    if (refreshResult === 'error') {
      return res;
    }

    // Retry the original request once.
    return fetch(url, options);
  }

  protected refactorEmptyData<T>(
    isSingleData: boolean,
    status: ApiResponseStatus,
  ): { status: ApiResponseStatus; data: T } {
    return {
      status,
      data: (isSingleData ? {} : []) as T,
    };
  }

  private handleError(
    errorType: ErrorsTypes,
    defaultErrorMsg: string,
    catchError?: unknown | Error,
  ): never {
    if (errorType === 'notFound/Next') notFound();

    if (catchError instanceof Error) throw new Error(catchError.message);
    throw new Error(defaultErrorMsg);
  }

  private correctRequetOptions(options: RequestInit = {}): RequestInit {
    const headers = new Headers(options.headers);
    const isFormData = options.body instanceof FormData;

    if (!isFormData && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    return {
      ...options,
      credentials: 'include',
      headers,
    };
  }
}

// TODO: remove using the GetRequest, PostRequest, PatchRequest, and DeleteRequest
