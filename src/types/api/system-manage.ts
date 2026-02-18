/**
 * 系统管理类型模块
 *
 * @module types/api/system-manage
 */

import type { CommonSearchParams, PaginatedResponse } from './common'

/** 用户列表项 */
export interface UserListItem {
  id: number
  username: string
  gender: string
  nickName: string
  phone: string
  email: string
  avatar: string
  status: string
  roles: Array<{
    id: number
    code: string
    name: string
    description: string
  }>
  createBy: string
  createdTime: string
  updateBy: string
  updatedTime: string
}

/** 用户列表 */
export type UserList = PaginatedResponse<UserListItem>

/** 用户搜索参数 */
export type UserSearchParams = Partial<
  Pick<UserListItem, 'id' | 'username' | 'status'> & {
    /** 角色ID */
    roleId?: number
    /** 手机号 */
    phone?: string
    /** 邮箱 */
    email?: string
  } & CommonSearchParams
>

/** 新增用户参数 */
export interface UserAddParams {
  /** 用户名 */
  username: string
  /** 密码 */
  password: string
  /** 邮箱 */
  email?: string
  /** 手机号 */
  phone: string
  /** 性别 */
  gender: string
  /** 昵称 */
  nickName?: string
  /** 头像 */
  avatar?: string
  /** 状态 */
  status?: string
  /** 角色列表 */
  role: string[]
}

/** 更新用户参数 */
export interface UserUpdateParams {
  /** 用户ID */
  id: number
  /** 用户名 */
  username?: string
  /** 邮箱 */
  email?: string
  /** 手机号 */
  phone?: string
  /** 性别 */
  gender?: string
  /** 昵称 */
  nickName?: string
  /** 头像 */
  avatar?: string
  /** 状态 */
  status?: string
  /** 角色列表 */
  role?: string[]
}

/** 角色列表项 */
export interface RoleListItem {
  id: number
  roleName: string
  roleCode: string
  description: string
  status: boolean
  createdTime: string
}

/** 角色列表 */
export type RoleList = PaginatedResponse<RoleListItem>

/** 角色搜索参数 */
export type RoleSearchParams = Partial<
  Pick<RoleListItem, 'id' | 'roleName' | 'roleCode' | 'description' | 'status'> & CommonSearchParams
>

/** 角色新增参数 */
export type RoleAddParams = Pick<RoleListItem, 'roleName' | 'roleCode' | 'description' | 'status'>

/** 角色更新参数 */
export type RoleUpdateParams = RoleListItem

/** 农户列表项 */
export interface FarmerItem {
  id: number
  userId: number
  realName: string
  idCard: string
  farmName: string
  farmAddress: string
  authFileUrl: string
  authStatus: number
  authTime: string
  createdTime: string
  updatedTime: string
}

/** 农户列表 */
export type FarmerList = PaginatedResponse<FarmerItem>

/** 农户搜索参数 */
export type FarmerSearchParams = Partial<
  Pick<
    FarmerItem,
    'id' | 'userId' | 'realName' | 'idCard' | 'farmName' | 'farmAddress' | 'authStatus'
  > &
    CommonSearchParams
>

/** 农户新增参数 */
export type FarmerAddParams = Pick<
  FarmerItem,
  'userId' | 'realName' | 'idCard' | 'farmName' | 'farmAddress' | 'authFileUrl'
>

/** 农户更新参数 */
export type FarmerUpdateParams = FarmerItem

/** 农户认证参数 */
export type FarmerAuthParams = Pick<
  FarmerItem,
  'userId' | 'realName' | 'idCard' | 'farmName' | 'farmAddress' | 'authFileUrl'
>

/** 商品分类列表项 */
export interface CategoryListItem {
  id: number
  categoryName: string
  parentId: number
  parentName: string
  sort: number
  createdTime: string
  updatedTime: string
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
    'id' | 'productName' | 'categoryId' | 'farmerId' | 'shopId' | 'status'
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
