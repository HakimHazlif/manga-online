export const ApiResponseStatus = {
  SUCCESS: 'success',
  FAIL: 'fail',
  ERROR: 'error'
} as const
export type ApiResponseStatus =
  (typeof ApiResponseStatus)[keyof typeof ApiResponseStatus]
