import request from '@/utils/http'

export function fetchAddressPage(params: Api.Address.AddressQueryParams) {
  return request.get<Api.Common.PaginatedResponse<Api.Address.AddressInfo>>({
    url: '/api/addresses',
    params
  })
}

export function fetchAddressById(id: number) {
  return request.get<Api.Address.AddressInfo>({
    url: `/api/addresses/${id}`
  })
}

export function fetchCreateAddress(params: Api.Address.AddressCreateParams) {
  return request.post<void>({
    url: '/api/addresses',
    params
  })
}

export function fetchUpdateAddress(id: number, params: Api.Address.AddressUpdateParams) {
  return request.put<void>({
    url: `/api/addresses/${id}`,
    params
  })
}

export function fetchDeleteAddress(id: number) {
  return request.del<void>({
    url: `/api/addresses/${id}`
  })
}

export function fetchSetDefaultAddress(id: number, consumerId: number) {
  return request.put<void>({
    url: `/api/addresses/${id}/default`,
    params: { consumerId }
  })
}
