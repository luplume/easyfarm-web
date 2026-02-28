import request from '@/utils/http'

export function fetchGetShopList(params: Api.Shop.ShopSearchParams) {
  return request.get<Api.Shop.ShopList>({
    url: '/api/shop/page',
    params
  })
}

export function fetchGetShopById(id: number) {
  return request.get<Api.Shop.ShopListItem>({
    url: `/api/shop/${id}`
  })
}

export function fetchGetMyShop() {
  return request.get<Api.Shop.ShopListItem>({
    url: '/api/shop/my-shop'
  })
}

export function fetchAddShop(params: Api.Shop.ShopAddParams) {
  return request.post({
    url: '/api/shop/add',
    params
  })
}

export function fetchUpdateShop(params: Api.Shop.ShopUpdateParams) {
  return request.put({
    url: '/api/shop/update',
    params
  })
}

export function fetchDeleteShop(id: number) {
  return request.del({
    url: `/api/shop/delete/${id}`
  })
}

export function fetchGetShopStats(shopId: number) {
  return request.get<Api.Shop.ShopStats>({
    url: `/api/shop/stats/${shopId}`
  })
}
