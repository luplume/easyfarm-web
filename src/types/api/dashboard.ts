/**
 * 仪表盘数据类型模块
 *
 * @module types/api/dashboard
 */

/** 管理员统计数据 */
export interface AdminStats {
  totalTransactionAmount: number | string
  monthOrders: number
  activeFarmers: number
  pendingFarmers: number
}

/** 农户统计数据 */
export interface FarmerStats {
  monthSales: number | string
  monthOrders: number
  pendingOrders: number
  onSaleProducts: number
}

/** 销售趋势数据 */
export interface SalesTrendData {
  month: string
  amount: number | string
}

/** 分类销售数据 */
export interface CategorySalesData {
  categoryName: string
  salesAmount: number | string
}

/** 商品销量排行数据 */
export interface ProductSalesRank {
  rank: number
  productName: string
  salesCount: number
  revenue: number
}

/** 待审核农户数据 */
export interface PendingFarmer {
  id: number
  name: string
  phone: string
  avatar: string
  applyTime: string
}

/** 待处理订单数据 */
export interface PendingOrder {
  id: number
  orderNo: string
  productName: string
  quantity: number
  customerName: string
  createTime: string
}

/** 库存预警数据 */
export interface StockWarningItem {
  id: number
  productName: string
  currentStock: number
  minStock: number
}

/** 系统动态数据 */
export interface SystemActivityItem {
  id: number
  type: 'farmer' | 'product' | 'order'
  description: string
  time: string
}
