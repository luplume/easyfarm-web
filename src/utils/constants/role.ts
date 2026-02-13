/**
 * 角色常量定义
 * @module utils/constants/role
 * @author Art Design Pro Team
 */

/**
 * 角色ID常量
 */
export const ROLE_ID = {
  /** 超级管理员 */
  SUPER_ADMIN: 1,
  /** 普通管理员 */
  ADMIN: 2,
  /** 消费者 */
  CONSUMER: 3,
  /** 农户 */
  FARMER: 4
} as const

/**
 * 角色编码常量
 */
export const ROLE_CODE = {
  /** 超级管理员 */
  SUPER_ADMIN: 'SUPER',
  /** 普通管理员 */
  ADMIN: 'ADMIN',
  /** 消费者 */
  CONSUMER: 'CONSUMER',
  /** 农户 */
  FARMER: 'FARMER'
} as const

/**
 * 角色名称常量
 */
export const ROLE_NAME = {
  /** 超级管理员 */
  SUPER_ADMIN: '超级管理员',
  /** 普通管理员 */
  ADMIN: '普通管理员',
  /** 消费者 */
  CONSUMER: '消费者',
  /** 农户 */
  FARMER: '农户'
} as const

/**
 * 角色类型枚举
 */
export enum RoleType {
  /** 超级管理员 */
  SUPER_ADMIN = 1,
  /** 普通管理员 */
  ADMIN = 2,
  /** 消费者 */
  CONSUMER = 3,
  /** 农户 */
  FARMER = 4
}

/**
 * 角色编码枚举
 */
export enum RoleCode {
  /** 超级管理员 */
  SUPER_ADMIN = 'SUPER',
  /** 普通管理员 */
  ADMIN = 'ADMIN',
  /** 消费者 */
  CONSUMER = 'CONSUMER',
  /** 农户 */
  FARMER = 'FARMER'
}
