import request from '@/utils/http'
import { AppRouteRecord } from '@/types/router'

// 获取菜单列表
export function fetchGetMenuList() {
  return request.get<AppRouteRecord[]>({
    url: '/api/v3/system/menus/simple'
  })
}

// 获取用户列表
export function fetchGetUserList(params: Api.SystemManage.UserSearchParams) {
  return request.get<Api.SystemManage.UserList>({
    url: '/api/user/page',
    params
  })
}

// 新增用户
export function fetchAddUser(params: Api.SystemManage.UserAddParams) {
  return request.post({
    url: '/api/user/add',
    params
  })
}

// 更新用户
export function fetchUpdateUser(params: Api.SystemManage.UserUpdateParams) {
  return request.put({
    url: '/api/user/update',
    params
  })
}

// 删除用户
export function fetchDeleteUser(id: number) {
  return request.del({
    url: `/api/user/delete/${id}`
  })
}

// 获取角色列表
export function fetchGetRoleList(params: Api.SystemManage.RoleSearchParams) {
  return request.get<Api.SystemManage.RoleList>({
    url: '/api/role/page',
    params
  })
}

// 新增角色
export function fetchAddRole(params: Api.SystemManage.RoleAddParams) {
  return request.post({
    url: '/api/role/add',
    params
  })
}

// 更新角色
export function fetchUpdateRole(params: Api.SystemManage.RoleUpdateParams) {
  return request.put({
    url: '/api/role/update',
    params
  })
}

// 删除角色
export function fetchDeleteRole(id: number) {
  return request.del({
    url: `/api/role/delete/${id}`
  })
}

// 获取农户列表
export function fetchGetFarmerList(params: Api.SystemManage.FarmerSearchParams) {
  return request.get<Api.SystemManage.FarmerList>({
    url: '/api/farmer/page',
    params
  })
}

// 获取农户详情
export function fetchGetFarmerById(id: number) {
  return request.get<Api.SystemManage.FarmerItem>({
    url: `/api/farmer/getById/${id}`
  })
}

// 新增农户
export function fetchAddFarmer(params: Api.SystemManage.FarmerAddParams) {
  return request.post({
    url: '/api/farmer/add',
    params
  })
}

// 更新农户
export function fetchUpdateFarmer(params: Api.SystemManage.FarmerUpdateParams) {
  return request.put({
    url: '/api/farmer/update',
    params
  })
}

// 删除农户
export function fetchDeleteFarmer(id: number) {
  return request.del({
    url: `/api/farmer/delete/${id}`
  })
}

// 提交农户认证
export function fetchSubmitFarmerAuth(params: Api.SystemManage.FarmerAuthParams) {
  return request.post({
    url: '/api/farmer/submitAuth',
    params
  })
}

// 审核农户认证
export function fetchAuditFarmerAuth(id: number, authStatus: number) {
  return request.put({
    url: `/api/farmer/auditAuth/${id}?authStatus=${authStatus}`
  })
}

// 获取商品分类列表
export function fetchGetCategoryList(params: Api.SystemManage.CategorySearchParams) {
  return request.get<Api.SystemManage.CategoryList>({
    url: '/api/product-category/page',
    params
  })
}

// 获取所有商品分类（树形结构）
export function fetchGetCategoryTree() {
  return request.get<Api.SystemManage.CategoryListItem[]>({
    url: '/api/product-category/tree'
  })
}

// 新增商品分类
export function fetchAddCategory(params: Api.SystemManage.CategoryAddParams) {
  return request.post({
    url: '/api/product-category/add',
    params
  })
}

// 更新商品分类
export function fetchUpdateCategory(params: Api.SystemManage.CategoryUpdateParams) {
  return request.put({
    url: '/api/product-category/update',
    params
  })
}

// 删除商品分类
export function fetchDeleteCategory(id: number) {
  return request.del({
    url: `/api/product-category/delete/${id}`
  })
}

// 获取商品列表
export function fetchGetProductList(params: Api.SystemManage.ProductSearchParams) {
  return request.get<Api.SystemManage.ProductList>({
    url: '/api/product/page',
    params
  })
}

// 获取商品详情
export function fetchGetProductById(id: number) {
  return request.get<Api.SystemManage.ProductListItem>({
    url: `/api/product/${id}`
  })
}

// 新增商品
export function fetchAddProduct(params: Api.SystemManage.ProductAddParams) {
  return request.post({
    url: '/api/product/add',
    params
  })
}

// 更新商品
export function fetchUpdateProduct(params: Api.SystemManage.ProductUpdateParams) {
  return request.put({
    url: '/api/product/update',
    params
  })
}

// 删除商品
export function fetchDeleteProduct(id: number) {
  return request.del({
    url: `/api/product/delete/${id}`
  })
}

// 获取商品数据列表
export function fetchGetProductDataList(params: Api.SystemManage.ProductDataSearchParams) {
  return request.get<Api.SystemManage.ProductDataList>({
    url: '/api/product-data/page',
    params
  })
}

// 获取商品数据详情
export function fetchGetProductDataById(id: number) {
  return request.get<Api.SystemManage.ProductDataItem>({
    url: `/api/product-data/${id}`
  })
}

// 新增商品数据
export function fetchAddProductData(params: Api.SystemManage.ProductDataAddParams) {
  return request.post({
    url: '/api/product-data/add',
    params
  })
}

// 更新商品数据
export function fetchUpdateProductData(params: Api.SystemManage.ProductDataUpdateParams) {
  return request.put({
    url: '/api/product-data/update',
    params
  })
}

// 删除商品数据
export function fetchDeleteProductData(id: number) {
  return request.del({
    url: `/api/product-data/delete/${id}`
  })
}
