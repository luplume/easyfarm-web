/**
 * 内容运营类型模块
 *
 * @module types/api/content-operation
 */

/** 内容状态枚举 */
export enum ContentStatus {
  /** 禁用 */
  DISABLED = 0,
  /** 启用 */
  ENABLED = 1
}

/** 内容运营信息 */
export interface ContentOperationInfo {
  /** ID */
  id: number
  /** 标题 */
  title: string
  /** 类型（资讯/活动等） */
  type: string
  /** 封面图地址 */
  coverUrl?: string
  /** 内容详情 */
  contentDesc: string
  /** 排序 */
  sort: number
  /** 状态 */
  status: ContentStatus
  /** 创建时间 */
  createTime: string
}

/** 内容运营查询参数 */
export interface ContentOperationQueryParams {
  /** 当前页码 */
  current: number
  /** 每页条数 */
  size: number
  /** 标题 */
  title?: string
  /** 类型 */
  type?: string
  /** 状态 */
  status?: number
}

/** 内容运营创建参数 */
export interface ContentOperationCreateParams {
  /** 标题 */
  title: string
  /** 类型 */
  type: string
  /** 封面图地址 */
  coverUrl?: string
  /** 内容详情 */
  contentDesc: string
  /** 排序 */
  sort?: number
  /** 状态 */
  status: ContentStatus
}

/** 内容运营更新参数 */
export interface ContentOperationUpdateParams {
  /** 标题 */
  title?: string
  /** 类型 */
  type?: string
  /** 封面图地址 */
  coverUrl?: string
  /** 内容详情 */
  contentDesc?: string
  /** 排序 */
  sort?: number
  /** 状态 */
  status?: ContentStatus
}
