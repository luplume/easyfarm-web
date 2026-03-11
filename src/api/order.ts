import request from '@/utils/http'

export function fetchGetOrderList(params: Api.Order.OrderSearchParams) {
  return request.get<Api.Order.OrderList>({
    url: '/api/orders',
    params
  })
}

export function fetchGetOrderById(id: number) {
  return request.get<Api.Order.OrderListItem>({
    url: `/api/orders/${id}`
  })
}

export function fetchGetOrderDetails(id: number) {
  return request.get<Api.Order.OrderDetailItem[]>({
    url: `/api/orders/${id}/details`
  })
}

export function fetchCreateOrder(params: Api.Order.OrderCreateParams) {
  return request.post<void>({
    url: '/api/orders',
    params
  })
}

export function fetchUpdateOrder(id: number, params: Api.Order.OrderUpdateParams) {
  return request.put<void>({
    url: `/api/orders/${id}`,
    params
  })
}

export function fetchDeleteOrder(id: number) {
  return request.del<void>({
    url: `/api/orders/${id}`
  })
}

export function fetchCancelOrder(id: number) {
  return request.put<void>({
    url: `/api/orders/${id}/cancel`
  })
}

export function fetchShipOrder(id: number) {
  return request.put<void>({
    url: `/api/orders/${id}/ship`
  })
}

export function fetchCancelShip(id: number) {
  return request.put<void>({
    url: `/api/orders/${id}/cancel-ship`
  })
}

export function fetchConfirmReceive(id: number) {
  return request.put<void>({
    url: `/api/orders/${id}/confirm`
  })
}
