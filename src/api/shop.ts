import request from '@/utils/http'

export function fetchShopPage(params: Api.Shop.ShopQueryParams) {
  return request.get<Api.Common.PaginatedResponse<Api.Shop.ShopInfo>>({
    url: '/api/shops',
    params
  })
}

export function fetchShopById(id: number) {
  return request.get<Api.Shop.ShopInfo>({
    url: `/api/shops/${id}`
  })
}

export function fetchCurrentShop() {
  return request.get<Api.Shop.ShopInfo>({
    url: '/api/shops/current'
  })
}

export function fetchCreateShop(params: Api.Shop.ShopCreateParams) {
  return request.post<void>({
    url: '/api/shops',
    params
  })
}

export function fetchUpdateShop(id: number, params: Api.Shop.ShopUpdateParams) {
  return request.put<void>({
    url: `/api/shops/${id}`,
    params
  })
}

export function fetchDeleteShop(id: number) {
  return request.del<void>({
    url: `/api/shops/${id}`
  })
}

export function fetchGetShopStats(shopId: number) {
  return request.get<Api.Shop.ShopStats>({
    url: `/api/shop/stats/${shopId}`
  })
}
