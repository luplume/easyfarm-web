/**
 * 商品类型模块
 *
 * @module types/api/product
 */

import type { CommonSearchParams, PaginatedResponse } from './common'

/** 商品分类列表项 */
export interface CategoryListItem {
  id: number
  categoryName: string
  parentId: number
  parentName: string
  sort: number
  createdTime: string
  updatedTime: string
  children?: CategoryListItem[]
}

/** 商品分类列表 */
export type CategoryList = PaginatedResponse<CategoryListItem>

/** 商品分类搜索参数 */
export type CategorySearchParams = Partial<
  Pick<CategoryListItem, 'id' | 'categoryName' | 'parentId'> & CommonSearchParams
>

export type CategoryAddParams = Pick<CategoryListItem, 'categoryName' | 'parentId' | 'sort'>

export type CategoryUpdateParams = Pick<
  CategoryListItem,
  'id' | 'categoryName' | 'parentId' | 'sort'
>

/** 商品列表项 */
export interface ProductListItem {
  id: number
  productCode: string
  productName: string
  price: number
  stock: number
  coverImage: string
  sliderImages: string
  description: string
  farmerId: number
  farmerName: string
  shopId: number
  shopName: string
  categoryId: number
  categoryName: string
  categoryPath: string
  status: number
  createdTime: string
  updatedTime: string
}

/** 商品列表 */
export type ProductList = PaginatedResponse<ProductListItem>

/** 商品搜索参数 */
export type ProductSearchParams = Partial<
  Pick<
    ProductListItem,
    'id' | 'productCode' | 'productName' | 'categoryId' | 'farmerId' | 'shopId' | 'status'
  > &
    CommonSearchParams & {
      currentRole?: string
    }
>

/** 商品新增参数 */
export interface ProductAddParams {
  productName: string
  categoryId: number
  price: number
  stock: number
  coverImage?: string
  sliderImages?: string
  description?: string
}

/** 商品更新参数 */
export interface ProductUpdateParams {
  productName?: string
  categoryId?: number
  price?: number
  stock?: number
  coverImage?: string
  sliderImages?: string
  description?: string
  status?: number
}

/** 商品数据列表项 */
export interface ProductDataItem {
  id: number
  statDate: string
  productId: number
  productName: string
  salesVolume: number
  pageViews: number
}

/** 商品数据列表 */
export type ProductDataList = PaginatedResponse<ProductDataItem>

/** 商品数据搜索参数 */
export interface ProductDataSearchParams {
  current: number
  size: number
  productId?: number
  statDateStart?: string
  statDateEnd?: string
}

/** 商品数据新增参数 */
export interface ProductDataAddParams {
  statDate: string
  productId: number
  salesVolume?: number
  pageViews?: number
}

/** 商品数据更新参数 */
export interface ProductDataUpdateParams {
  statDate?: string
  productId?: number
  salesVolume?: number
  pageViews?: number
}
