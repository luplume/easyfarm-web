import request from '@/utils/http'

export function fetchCartPage(params: Api.Cart.CartQueryParams) {
  return request.get<Api.Common.PaginatedResponse<Api.Cart.CartInfo>>({
    url: '/api/carts',
    params
  })
}

export function fetchCartById(id: number) {
  return request.get<Api.Cart.CartInfo>({
    url: `/api/carts/${id}`
  })
}

export function fetchCreateCart(params: Api.Cart.CartCreateParams) {
  return request.post<void>({
    url: '/api/carts',
    params
  })
}

export function fetchUpdateCart(id: number, params: Api.Cart.CartUpdateParams) {
  return request.put<void>({
    url: `/api/carts/${id}`,
    params
  })
}

export function fetchDeleteCart(id: number) {
  return request.del<void>({
    url: `/api/carts/${id}`
  })
}
