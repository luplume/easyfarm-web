/**
 * 收货地址类型模块
 *
 * @module types/api/address
 */

/** 收货地址信息 */
export interface AddressInfo {
  /** 地址ID */
  id: number
  /** 关联消费者ID */
  consumerId: number
  /** 收货人姓名 */
  receiver: string
  /** 收货人电话 */
  phone: string
  /** 省份 */
  province: string
  /** 城市 */
  city: string
  /** 区县 */
  district: string
  /** 详细地址 */
  detailAddress: string
  /** 是否默认地址（0-否，1-是） */
  isDefault: number
  /** 创建时间 */
  createdTime: string
  /** 更新时间 */
  updatedTime: string
}

/** 收货地址查询参数 */
export interface AddressQueryParams {
  /** 当前页码 */
  current: number
  /** 每页条数 */
  size: number
  /** 关联消费者ID */
  consumerId?: number
  /** 收货人姓名 */
  receiver?: string
  /** 收货人电话 */
  phone?: string
}

/** 收货地址创建参数 */
export interface AddressCreateParams {
  /** 关联消费者ID */
  consumerId: number
  /** 收货人姓名 */
  receiver: string
  /** 收货人电话 */
  phone: string
  /** 省份 */
  province: string
  /** 城市 */
  city: string
  /** 区县 */
  district: string
  /** 详细地址 */
  detailAddress: string
  /** 是否默认地址（0-否，1-是） */
  isDefault?: number
}

/** 收货地址更新参数 */
export interface AddressUpdateParams {
  /** 收货人姓名 */
  receiver?: string
  /** 收货人电话 */
  phone?: string
  /** 省份 */
  province?: string
  /** 城市 */
  city?: string
  /** 区县 */
  district?: string
  /** 详细地址 */
  detailAddress?: string
  /** 是否默认地址（0-否，1-是） */
  isDefault?: number
}
