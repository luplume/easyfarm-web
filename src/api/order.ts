import request from '@/utils/http'

export function fetchGetOrderList(params: Api.Order.OrderSearchParams) {
  return request.get<Api.Order.OrderList>({
    url: '/api/orders/page',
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

export function fetchAddOrder(params: Api.Order.OrderAddParams) {
  return request.post({
    url: '/api/orders/add',
    params
  })
}

export function fetchUpdateOrder(params: Api.Order.OrderUpdateParams) {
  return request.put({
    url: '/api/orders/update',
    params
  })
}

export function fetchDeleteOrder(id: number) {
  return request.del({
    url: `/api/orders/delete/${id}`
  })
}

export function fetchCancelOrder(id: number) {
  return request.put({
    url: `/api/orders/${id}/cancel`
  })
}

export function fetchShipOrder(id: number) {
  return request.put({
    url: `/api/orders/${id}/ship`
  })
}

export function fetchCancelShip(id: number) {
  return request.put({
    url: `/api/orders/${id}/cancel-ship`
  })
}

export function fetchConfirmReceive(id: number) {
  return request.put({
    url: `/api/orders/${id}/confirm`
  })
}
