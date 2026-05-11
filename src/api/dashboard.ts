import request from '@/utils/http'

export function fetchAdminStats() {
  return request.get<Api.Dashboard.AdminStats>({
    url: '/api/dashboard/admin/stats'
  })
}

export function fetchFarmerStats() {
  return request.get<Api.Dashboard.FarmerStats>({
    url: '/api/dashboard/farmer/stats'
  })
}

export function fetchAdminSalesTrend() {
  return request.get<Api.Dashboard.SalesTrendData[]>({
    url: '/api/dashboard/admin/sales-trend'
  })
}

export function fetchFarmerSalesTrend() {
  return request.get<Api.Dashboard.SalesTrendData[]>({
    url: '/api/dashboard/farmer/sales-trend'
  })
}

export function fetchCategorySales() {
  return request.get<Api.Dashboard.CategorySalesData[]>({
    url: '/api/dashboard/admin/category-sales'
  })
}

export function fetchProductSalesRank() {
  return request.get<Api.Dashboard.ProductSalesRank[]>({
    url: '/api/dashboard/farmer/product-rank'
  })
}

export function fetchPendingFarmers(params?: { size?: number }) {
  return request.get<Api.Dashboard.PendingFarmer[]>({
    url: '/api/dashboard/admin/pending-farmers',
    params
  })
}

export function fetchPendingOrders(params?: { size?: number }) {
  return request.get<Api.Dashboard.PendingOrder[]>({
    url: '/api/dashboard/farmer/pending-orders',
    params
  })
}

export function fetchStockWarning() {
  return request.get<Api.Dashboard.StockWarningItem[]>({
    url: '/api/dashboard/farmer/stock-warning'
  })
}

export function fetchSystemActivity(params?: { size?: number }) {
  return request.get<Api.Dashboard.SystemActivityItem[]>({
    url: '/api/dashboard/admin/activity',
    params
  })
}

export function approveFarmer(id: number) {
  return request.put<void>({
    url: `/api/farmers/${id}/audit`,
    params: { auditStatus: 1 }
  })
}

export function rejectFarmer(id: number) {
  return request.put<void>({
    url: `/api/farmers/${id}/audit`,
    params: { auditStatus: 2 }
  })
}

export function shipOrder(id: number) {
  return request.put<void>({
    url: `/api/orders/${id}/ship`
  })
}
