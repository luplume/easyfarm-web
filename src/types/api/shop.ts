import type { CommonSearchParams, PaginatedResponse } from './common'

export interface ShopListItem {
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
  status: number
  openTime: string
  createdTime: string
  updatedTime: string
}

export type ShopList = PaginatedResponse<ShopListItem>

export type ShopSearchParams = Partial<
  Pick<ShopListItem, 'id' | 'shopName' | 'status'> & { farmerName: string } & CommonSearchParams
>

export interface ShopAddParams {
  shopName: string
  avatar?: string
  description?: string
  farmerId: number
  phone?: string
  email?: string
  province?: string
  city?: string
  district?: string
  detailAddress?: string
  openTime?: string
}

export interface ShopUpdateParams {
  id: number
  shopName?: string
  avatar?: string
  description?: string
  phone?: string
  email?: string
  province?: string
  city?: string
  district?: string
  detailAddress?: string
  openTime?: string
}

export interface ShopStats {
  totalSales: number
  totalOrders: number
  totalProducts: number
  monthlySales: number
  monthlyOrders: number
  avgRating: number
}
