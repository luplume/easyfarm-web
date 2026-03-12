/**
 * 消费者类型模块
 *
 * @module types/api/consumer
 */

/** 消费者信息 */
export interface ConsumerInfo {
  /** 消费者ID */
  id: number
  /** 用户ID */
  userId: number
  /** 用户名 */
  username?: string
  /** 手机号 */
  phone?: string
  /** 昵称 */
  nickname?: string
  /** 性别：0-未知，1-男，2-女 */
  gender?: number
  /** 真实姓名 */
  realName?: string
  /** 创建时间 */
  createdTime: string
  /** 更新时间 */
  updatedTime: string
}

/** 消费者查询参数 */
export interface ConsumerQueryParams {
  /** 当前页码 */
  current: number
  /** 每页条数 */
  size: number
  /** 用户ID */
  userId?: number
  /** 昵称 */
  nickname?: string
  /** 真实姓名 */
  realName?: string
  /** 手机号 */
  phone?: string
}

/** 消费者创建参数 */
export interface ConsumerCreateParams {
  /** 用户ID */
  userId: number
  /** 昵称 */
  nickname?: string
  /** 性别：0-未知，1-男，2-女 */
  gender?: number
  /** 真实姓名 */
  realName?: string
}

/** 消费者更新参数 */
export interface ConsumerUpdateParams {
  /** 昵称 */
  nickname?: string
  /** 性别：0-未知，1-男，2-女 */
  gender?: number
  /** 真实姓名 */
  realName?: string
}
