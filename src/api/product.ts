import request from '@/utils/http'

export function fetchGetCategoryList(params: Api.Product.CategorySearchParams) {
  return request.get<Api.Product.CategoryList>({
    url: '/api/product-categories',
    params
  })
}

export function fetchGetCategoryTree() {
  return request.get<Api.Product.CategoryListItem[]>({
    url: '/api/product-categories/tree'
  })
}

export function fetchAddCategory(params: Api.Product.CategoryAddParams) {
  return request.post({
    url: '/api/product-categories',
    params
  })
}

export function fetchUpdateCategory(id: number, params: Api.Product.CategoryUpdateParams) {
  return request.put({
    url: `/api/product-categories/${id}`,
    params
  })
}

export function fetchDeleteCategory(id: number) {
  return request.del({
    url: `/api/product-categories/${id}`
  })
}

export function fetchGetProductList(params: Api.Product.ProductSearchParams) {
  return request.get<Api.Product.ProductList>({
    url: '/api/products',
    params
  })
}

export function fetchGetProductById(id: number) {
  return request.get<Api.Product.ProductListItem>({
    url: `/api/products/${id}`
  })
}

export function fetchAddProduct(params: Api.Product.ProductAddParams) {
  return request.post({
    url: '/api/products',
    params
  })
}

export function fetchUpdateProduct(id: number, params: Api.Product.ProductUpdateParams) {
  return request.put({
    url: `/api/products/${id}`,
    params
  })
}

export function fetchDeleteProduct(id: number) {
  return request.del({
    url: `/api/products/${id}`
  })
}

export function fetchGetProductDataList(params: Api.Product.ProductDataSearchParams) {
  return request.get<Api.Product.ProductDataList>({
    url: '/api/product-data/page',
    params
  })
}

export function fetchGetProductDataById(id: number) {
  return request.get<Api.Product.ProductDataItem>({
    url: `/api/product-data/${id}`
  })
}

export function fetchAddProductData(params: Api.Product.ProductDataAddParams) {
  return request.post({
    url: '/api/product-data/add',
    params
  })
}

export function fetchUpdateProductData(params: Api.Product.ProductDataUpdateParams) {
  return request.put({
    url: '/api/product-data/update',
    params
  })
}

export function fetchDeleteProductData(id: number) {
  return request.del({
    url: `/api/product-data/delete/${id}`
  })
}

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
