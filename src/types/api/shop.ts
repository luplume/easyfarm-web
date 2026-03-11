import type { CommonSearchParams, PaginatedResponse } from './common'

export enum ShopStatus {
  RESTING = 0,
  OPEN = 1
}

export interface ShopInfo {
  id: number
  shopName: string
  avatar: string
  description: string
  farmerId: number
  farmerName: string
  phone: string
  province: string
  city: string
  district: string
  detailAddress: string
  status: ShopStatus
  openTime: string
  createdTime: string
  updatedTime: string
}

export type ShopList = PaginatedResponse<ShopInfo>

export type ShopQueryParams = Partial<
  Pick<ShopInfo, 'id' | 'shopName' | 'status'> & { farmerName: string } & CommonSearchParams
>

export interface ShopCreateParams {
  farmerId: number
  shopName: string
  avatar?: string
  description?: string
  province: string
  city: string
  district: string
  detailAddress: string
}

export interface ShopUpdateParams {
  shopName?: string
  avatar?: string
  description?: string
  province?: string
  city?: string
  district?: string
  detailAddress?: string
  status?: ShopStatus
}

export interface ShopStats {
  totalSales: number
  totalOrders: number
  totalProducts: number
  monthlySales: number
  monthlyOrders: number
  avgRating: number
}

export interface ShopDataItem {
  id: number
  statDate: string
  shopId: number
  shopName: string
  orderCount: number
  salesAmount: number
}

export type ShopDataList = PaginatedResponse<ShopDataItem>

export interface ShopDataSearchParams {
  current: number
  size: number
  shopId?: number
  statDateStart?: string
  statDateEnd?: string
}

export interface ShopDataCreateParams {
  statDate: string
  shopId: number
  orderCount?: number
  salesAmount?: number
}

export interface ShopDataUpdateParams {
  statDate?: string
  shopId?: number
  orderCount?: number
  salesAmount?: number
}
