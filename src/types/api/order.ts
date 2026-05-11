import type { CommonSearchParams, PaginatedResponse } from './common'

export interface OrderDetailItem {
  id: number
  orderId: number
  productId: number
  productName: string
  coverImage: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export interface OrderListItem {
  id: number
  orderNo: string
  consumerId: number
  consumerNickname: string
  consumerPhone: string
  addressId: number
  receiver: string
  phone: string
  province: string
  city: string
  district: string
  detailAddress: string
  fullAddress: string
  totalAmount: number
  status: number
  createdTime: string
  updatedTime: string
  payTime: string
  shipTime: string
  receiveTime: string
  orderDetails: OrderDetailItem[]
  totalQuantity: number
}

export type OrderList = PaginatedResponse<OrderListItem>

export type OrderSearchParams = Partial<
  Pick<OrderListItem, 'orderNo' | 'consumerId' | 'status'> &
    CommonSearchParams & { currentRole?: string }
>

export interface OrderCreateParams {
  orderNo?: string
  consumerId: number
  addressId: number
  totalAmount: number
  status?: number
}

export interface OrderUpdateParams {
  orderNo?: string
  consumerId?: number
  addressId?: number
  totalAmount?: number
  status?: number
}
