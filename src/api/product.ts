import request from '@/utils/http'

// 获取商品分类列表
export function fetchGetCategoryList(params: Api.Product.CategorySearchParams) {
  return request.get<Api.Product.CategoryList>({
    url: '/api/product-category/page',
    params
  })
}

// 获取所有商品分类（树形结构）
export function fetchGetCategoryTree() {
  return request.get<Api.Product.CategoryListItem[]>({
    url: '/api/product-category/tree'
  })
}

// 新增商品分类
export function fetchAddCategory(params: Api.Product.CategoryAddParams) {
  return request.post({
    url: '/api/product-category/add',
    params
  })
}

// 更新商品分类
export function fetchUpdateCategory(params: Api.Product.CategoryUpdateParams) {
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
export function fetchGetProductList(params: Api.Product.ProductSearchParams) {
  return request.get<Api.Product.ProductList>({
    url: '/api/products',
    params
  })
}

// 获取商品详情
export function fetchGetProductById(id: number) {
  return request.get<Api.Product.ProductListItem>({
    url: `/api/products/${id}`
  })
}

// 新增商品
export function fetchAddProduct(params: Api.Product.ProductAddParams) {
  return request.post({
    url: '/api/products',
    params
  })
}

// 更新商品
export function fetchUpdateProduct(id: number, params: Api.Product.ProductUpdateParams) {
  return request.put({
    url: `/api/products/${id}`,
    params
  })
}

// 删除商品
export function fetchDeleteProduct(id: number) {
  return request.del({
    url: `/api/products/${id}`
  })
}

// 获取商品数据列表
export function fetchGetProductDataList(params: Api.Product.ProductDataSearchParams) {
  return request.get<Api.Product.ProductDataList>({
    url: '/api/product-data/page',
    params
  })
}

// 获取商品数据详情
export function fetchGetProductDataById(id: number) {
  return request.get<Api.Product.ProductDataItem>({
    url: `/api/product-data/${id}`
  })
}

// 新增商品数据
export function fetchAddProductData(params: Api.Product.ProductDataAddParams) {
  return request.post({
    url: '/api/product-data/add',
    params
  })
}

// 更新商品数据
export function fetchUpdateProductData(params: Api.Product.ProductDataUpdateParams) {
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

// 审核商品
export function fetchAuditProduct(params: {
  id: number
  auditStatus: number
  auditRemark?: string
}) {
  return request.put({
    url: `/api/products/${params.id}/audit`,
    params: {
      auditStatus: params.auditStatus,
      auditRemark: params.auditRemark
    }
  })
}
