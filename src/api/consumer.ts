import request from '@/utils/http'

export function fetchConsumerPage(params: Api.Consumer.ConsumerQueryParams) {
  return request.get<Api.Common.PaginatedResponse<Api.Consumer.ConsumerInfo>>({
    url: '/api/consumers',
    params
  })
}

export function fetchConsumerById(id: number) {
  return request.get<Api.Consumer.ConsumerInfo>({
    url: `/api/consumers/${id}`
  })
}

export function fetchCreateConsumer(params: Api.Consumer.ConsumerCreateParams) {
  return request.post<void>({
    url: '/api/consumers',
    params
  })
}

export function fetchUpdateConsumer(id: number, params: Api.Consumer.ConsumerUpdateParams) {
  return request.put<void>({
    url: `/api/consumers/${id}`,
    params
  })
}

export function fetchDeleteConsumer(id: number) {
  return request.del<void>({
    url: `/api/consumers/${id}`
  })
}

export function fetchCurrentConsumer() {
  return request.get<Api.Consumer.ConsumerInfo>({
    url: '/api/consumers/current'
  })
}
