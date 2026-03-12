import request from '@/utils/http'

export function fetchContentOperationPage(
  params: Api.ContentOperation.ContentOperationQueryParams
) {
  return request.get<Api.Common.PaginatedResponse<Api.ContentOperation.ContentOperationInfo>>({
    url: '/api/content-operations',
    params
  })
}

export function fetchContentOperationById(id: number) {
  return request.get<Api.ContentOperation.ContentOperationInfo>({
    url: `/api/content-operations/${id}`
  })
}

export function fetchCreateContentOperation(
  params: Api.ContentOperation.ContentOperationCreateParams
) {
  return request.post<void>({
    url: '/api/content-operations',
    params
  })
}

export function fetchUpdateContentOperation(
  id: number,
  params: Api.ContentOperation.ContentOperationUpdateParams
) {
  return request.put<void>({
    url: `/api/content-operations/${id}`,
    params
  })
}

export function fetchDeleteContentOperation(id: number) {
  return request.del<void>({
    url: `/api/content-operations/${id}`
  })
}
