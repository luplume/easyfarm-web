/**
 * 管理员类型模块
 *
 * @module types/api/admin
 */

/** 管理员状态枚举 */
export enum AdminStatus {
  /** 禁用 */
  DISABLED = 0,
  /** 启用 */
  ENABLED = 1
}

/** 管理员等级枚举 */
export enum AdminLevel {
  /** 普通管理员 */
  NORMAL = 1,
  /** 超级管理员 */
  SUPER = 2
}

/** 管理员信息 */
export interface AdminInfo {
  /** ID */
  id: number
  /** 用户ID */
  userId: number
  /** 用户名 */
  username?: string
  /** 真实姓名 */
  realName: string
  /** 管理员等级 */
  adminLevel: AdminLevel
  /** 状态 */
  status: AdminStatus
  /** 创建时间 */
  createdTime: string
  /** 更新时间 */
  updatedTime: string
}

/** 管理员查询参数 */
export interface AdminQueryParams {
  /** 当前页码 */
  current: number
  /** 每页条数 */
  size: number
  /** 真实姓名 */
  realName?: string
  /** 管理员等级 */
  adminLevel?: AdminLevel
  /** 状态列表 */
  statusList?: number[]
  /** 状态 */
  status?: AdminStatus
}

/** 管理员创建参数 */
export interface AdminCreateParams {
  /** 用户ID */
  userId: number
  /** 真实姓名 */
  realName: string
  /** 管理员等级 */
  adminLevel: AdminLevel
}

/** 管理员更新参数 */
export interface AdminUpdateParams {
  /** 真实姓名 */
  realName?: string
  /** 管理员等级 */
  adminLevel?: AdminLevel
  /** 状态 */
  status?: AdminStatus
}
