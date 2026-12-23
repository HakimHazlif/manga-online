import type { ApiResponseStatus } from '../enums/api'

export type PaginationMetadata = {
  page: number
  resultsNumber: number
  pages: number
  total: number
}

export interface ApiResponse<T> {
  status: ApiResponseStatus
  data: T
  metadata?: PaginationMetadata
  message?: string
}
