import request from '@/utils/http'

export function fetchShopPage(params: Api.Shop.ShopQueryParams) {
  return request.get<Api.Shop.ShopList>({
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

export function fetchToggleShopStatus(status: number) {
  return request.put<void>({
    url: `/api/shops/status?status=${status}`
  })
}

export function fetchCurrentShopStats() {
  return request.get<Api.Shop.ShopStats>({
    url: '/api/shops/current/stats'
  })
}

export function fetchShopDataList(params: Api.Shop.ShopDataSearchParams) {
  return request.get<Api.Shop.ShopDataList>({
    url: '/api/shop-data',
    params
  })
}

export function fetchShopDataById(id: number) {
  return request.get<Api.Shop.ShopDataItem>({
    url: `/api/shop-data/${id}`
  })
}

export function fetchAddShopData(params: Api.Shop.ShopDataCreateParams) {
  return request.post({
    url: '/api/shop-data',
    params
  })
}

export function fetchUpdateShopData(id: number, params: Api.Shop.ShopDataUpdateParams) {
  return request.put({
    url: `/api/shop-data/${id}`,
    params
  })
}

export function fetchDeleteShopData(id: number) {
  return request.del({
    url: `/api/shop-data/${id}`
  })
}

export function fetchHotProducts(limit?: number) {
  return request.get<Api.Shop.HotProduct[]>({
    url: '/api/shops/current/hot-products',
    params: limit ? { limit } : undefined
  })
}

export function fetchRecentOrders(limit?: number) {
  return request.get<Api.Shop.RecentOrder[]>({
    url: '/api/shops/current/recent-orders',
    params: limit ? { limit } : undefined
  })
}
