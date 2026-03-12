/**
 * 购物车类型模块
 *
 * @module types/api/cart
 */

/** 购物车信息 */
export interface CartInfo {
  /** 购物车ID */
  id: number
  /** 消费者ID */
  consumerId: number
  /** 消费者昵称 */
  consumerNickname?: string
  /** 商品ID */
  productId: number
  /** 商品名称 */
  productName?: string
  /** 商品封面图 */
  productCoverImage?: string
  /** 商品单价 */
  productPrice?: number
  /** 商品库存 */
  productStock?: number
  /** 商品数量 */
  quantity: number
  /** 小计金额 */
  subtotal?: number
  /** 创建时间 */
  createdTime: string
  /** 更新时间 */
  updatedTime: string
}

/** 购物车查询参数 */
export interface CartQueryParams {
  /** 当前页码 */
  current: number
  /** 每页条数 */
  size: number
  /** 消费者ID */
  consumerId?: number
  /** 商品ID */
  productId?: number
}

/** 购物车创建参数 */
export interface CartCreateParams {
  /** 消费者ID */
  consumerId: number
  /** 商品ID */
  productId: number
  /** 商品数量 */
  quantity: number
}

/** 购物车更新参数 */
export interface CartUpdateParams {
  /** 商品数量 */
  quantity: number
}
