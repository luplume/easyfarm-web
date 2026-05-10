/**
 * 农户类型模块
 *
 * @module types/api/farmer
 */

/** 农户状态枚举 */
export enum FarmerStatus {
  /** 未认证 */
  PENDING = 0,
  /** 待审核 */
  AUDITING = 1,
  /** 已认证 */
  APPROVED = 2,
  /** 认证失败 */
  FAILED = 3,
  /** 禁用 */
  DISABLED = 4
}

/** 农户信息 */
export interface FarmerInfo {
  /** ID */
  id: number
  /** 用户ID */
  userId: number
  /** 用户名 */
  username?: string
  /** 真实姓名 */
  realName: string
  /** 身份证号 */
  idCard: string
  /** 省份 */
  province: string
  /** 城市 */
  city: string
  /** 区/县 */
  district: string
  /** 详细地址 */
  detailAddress: string
  /** 身份证正面图片 */
  idCardFront?: string
  /** 身份证反面图片 */
  idCardBack?: string
  /** 认证图片 */
  certificationImage?: string
  /** 状态 */
  status: FarmerStatus
  /** 备注 */
  remark?: string
  /** 认证时间 */
  authTime?: string
  /** 创建时间 */
  createdTime: string
  /** 更新时间 */
  updatedTime: string
}

/** 农户查询参数 */
export interface FarmerQueryParams {
  /** 当前页码 */
  current: number
  /** 每页条数 */
  size: number
  /** 真实姓名 */
  realName?: string
  /** 身份证号 */
  idCard?: string
  /** 地址 */
  address?: string
  /** 状态列表 */
  statusList?: number[]
  /** 状态 */
  status?: number
}

/** 农户创建参数 */
export interface FarmerCreateParams {
  /** 用户ID */
  userId: number
  /** 真实姓名 */
  realName: string
  /** 身份证号 */
  idCard: string
  /** 省份 */
  province: string
  /** 城市 */
  city: string
  /** 区/县 */
  district: string
  /** 详细地址 */
  detailAddress: string
  /** 认证图片 */
  certificationImage?: string
}

/** 农户更新参数 */
export interface FarmerUpdateParams {
  /** 真实姓名 */
  realName?: string
  /** 身份证号 */
  idCard?: string
  /** 省份 */
  province?: string
  /** 城市 */
  city?: string
  /** 区/县 */
  district?: string
  /** 详细地址 */
  detailAddress?: string
  /** 认证图片 */
  certificationImage?: string
}

/** 农户认证申请参数 */
export interface FarmerAuthParams {
  /** 真实姓名 */
  realName: string
  /** 身份证号 */
  idCard: string
  /** 省份 */
  province: string
  /** 城市 */
  city: string
  /** 区/县 */
  district: string
  /** 详细地址 */
  detailAddress: string
  /** 认证图片 */
  certificationImage: string
}

/** 农户审核参数 */
export interface FarmerAuditParams {
  /** 状态 */
  status: FarmerStatus
  /** 备注 */
  remark?: string
}

/** 农户禁用/解禁参数 */
export interface FarmerToggleStatusParams {
  /** 状态 */
  status: FarmerStatus
}
