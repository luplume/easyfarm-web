/**
 * 通用类型模块
 *
 * @module types/api/common
 */

/** 分页参数 */
export interface PaginationParams {
  /** 当前页码 */
  current: number
  /** 每页条数 */
  size: number
  /** 总条数 */
  total: number
}

/** 通用搜索参数 */
export type CommonSearchParams = Pick<PaginationParams, 'current' | 'size'>

/** 分页响应基础结构 */
export interface PaginatedResponse<T = any> {
  records: T[]
  current: number
  size: number
  total: number
}

/** 通用响应结构 */
export interface Response<T = unknown> {
  /** 状态码 */
  code: number
  /** 消息 */
  message: string
  /** 数据 */
  data: T
}

/** 启用状态 */
export type EnableStatus = '1' | '2'
