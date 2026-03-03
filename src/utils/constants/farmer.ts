/**
 * 农户常量定义
 * @module utils/constants/farmer
 * @author Art Design Pro Team
 */

/**
 * 农户状态常量
 */
export const FARMER_STATUS = {
  /** 待认证 */
  PENDING: 0,
  /** 审核中 */
  AUDITING: 1,
  /** 已认证 */
  APPROVED: 2,
  /** 认证失败 */
  FAILED: 3,
  /** 禁用 */
  DISABLED: 4
} as const

/**
 * 农户状态编码常量
 */
export const FARMER_STATUS_CODE = {
  /** 待认证 */
  PENDING: 'PENDING',
  /** 审核中 */
  AUDITING: 'AUDITING',
  /** 已认证 */
  APPROVED: 'APPROVED',
  /** 认证失败 */
  FAILED: 'FAILED',
  /** 禁用 */
  DISABLED: 'DISABLED'
} as const

/**
 * 农户状态名称常量
 */
export const FARMER_STATUS_NAME = {
  /** 待认证 */
  PENDING: '待认证',
  /** 审核中 */
  AUDITING: '审核中',
  /** 已认证 */
  APPROVED: '已认证',
  /** 认证失败 */
  FAILED: '认证失败',
  /** 禁用 */
  DISABLED: '禁用'
} as const

/**
 * 农户状态枚举
 */
export enum FarmerStatus {
  /** 待认证 */
  PENDING = 0,
  /** 审核中 */
  AUDITING = 1,
  /** 已认证 */
  APPROVED = 2,
  /** 认证失败 */
  FAILED = 3,
  /** 禁用 */
  DISABLED = 4
}

/**
 * 农户状态编码枚举
 */
export enum FarmerStatusCode {
  /** 待认证 */
  PENDING = 'PENDING',
  /** 审核中 */
  AUDITING = 'AUDITING',
  /** 已认证 */
  APPROVED = 'APPROVED',
  /** 认证失败 */
  FAILED = 'FAILED',
  /** 禁用 */
  DISABLED = 'DISABLED'
}

/**
 * 农户认证等级常量
 */
export const FARMER_CERT_LEVEL = {
  /** 基础认证 */
  BASIC: 1,
  /** 中级认证 */
  INTERMEDIATE: 2,
  /** 高级认证 */
  ADVANCED: 3
} as const

/**
 * 农户认证等级编码常量
 */
export const FARMER_CERT_LEVEL_CODE = {
  /** 基础认证 */
  BASIC: 'BASIC',
  /** 中级认证 */
  INTERMEDIATE: 'INTERMEDIATE',
  /** 高级认证 */
  ADVANCED: 'ADVANCED'
} as const

/**
 * 农户认证等级名称常量
 */
export const FARMER_CERT_LEVEL_NAME = {
  /** 基础认证 */
  BASIC: '基础认证',
  /** 中级认证 */
  INTERMEDIATE: '中级认证',
  /** 高级认证 */
  ADVANCED: '高级认证'
} as const

/**
 * 农户认证等级枚举
 */
export enum FarmerCertLevel {
  /** 基础认证 */
  BASIC = 1,
  /** 中级认证 */
  INTERMEDIATE = 2,
  /** 高级认证 */
  ADVANCED = 3
}

/**
 * 农户认证等级编码枚举
 */
export enum FarmerCertLevelCode {
  /** 基础认证 */
  BASIC = 'BASIC',
  /** 中级认证 */
  INTERMEDIATE = 'INTERMEDIATE',
  /** 高级认证 */
  ADVANCED = 'ADVANCED'
}
