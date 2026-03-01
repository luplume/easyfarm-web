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
    CommonSearchParams
>

/** 商品新增参数 */
export interface ProductAddParams {
  productName: string
  categoryId: number
  price: number
  stock: number
  coverImage: string
  sliderImages?: string
  description?: string
  farmerId?: number
  shopId?: number
}

/** 商品更新参数 */
export interface ProductUpdateParams {
  id: number
  productName?: string
  categoryId?: number
  price?: number
  stock?: number
  coverImage?: string
  sliderImages?: string
  description?: string
  farmerId?: number
  shopId?: number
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
export type ProductDataSearchParams = Partial<
  Pick<ProductDataItem, 'id' | 'productId'> & CommonSearchParams
>

/** 商品数据新增参数 */
export type ProductDataAddParams = Pick<
  ProductDataItem,
  'statDate' | 'productId' | 'salesVolume' | 'pageViews'
>

/** 商品数据更新参数 */
export type ProductDataUpdateParams = Pick<
  ProductDataItem,
  'id' | 'statDate' | 'productId' | 'salesVolume' | 'pageViews'
>
