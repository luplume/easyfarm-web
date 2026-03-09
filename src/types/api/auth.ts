/**
 * 认证类型模块
 *
 * @module types/api/auth
 */

/** 登录参数 */
export interface LoginParams {
  username: string
  password: string
}

/** 登录响应 */
export interface LoginResponse {
  accessToken: string
  refreshToken: string
}

/** 用户信息 */
export interface UserInfo {
  id: string
  username: string
  email: string
  phone: string
  address: string
  avatar: string
  roles: string[]
}

/** 修改密码参数 */
export interface ChangePasswordParams {
  /** 当前密码 */
  oldPassword: string
  /** 新密码 */
  newPassword: string
}

export interface UpdateCurrentUserParams {
  username?: string
  phone?: string
  email?: string
  avatar?: string
}
