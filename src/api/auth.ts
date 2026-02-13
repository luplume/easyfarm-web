import request from '@/utils/http'
// import { useUserStore } from '@/store/modules/user'

/**
 * 登录
 * @param params 登录参数
 * @returns 登录响应
 */
export function fetchLogin(params: Api.Auth.LoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/api/auth/login',
    params
    // showSuccessMessage: true // 显示成功消息
    // showErrorMessage: false // 不显示错误消息
  })
}

/**
 * 获取当前用户信息
 * @returns 用户信息
 */
export function fetchGetCurrentUserInfo() {
  return request.get<Api.Auth.UserInfo>({
    url: '/api/auth/me'
  })
}

/**
 * 修改密码
 * @param params 密码修改参数
 * @returns 修改结果
 */
export function fetchChangePassword(params: Api.Auth.ChangePasswordParams) {
  return request.post<Api.Common.Response>({
    url: '/api/auth/updatePassword',
    params,
    showSuccessMessage: true,
    showErrorMessage: true
  })
}

/**
 * 更新用户信息
 * @param params 用户信息参数
 * @returns 更新结果
 */
export function fetchUpdateUser(params: Api.Auth.UpdateUserParams) {
  return request.put<Api.Common.Response>({
    url: '/api/user/update',
    params,
    showSuccessMessage: true,
    showErrorMessage: true
  })
}

/**
 * 更新当前用户信息
 * @param params 用户信息参数
 * @returns 更新结果
 */
export function fetchUpdateCurrentUser(params: Api.Auth.UpdateUserParams) {
  return request.put<Api.Common.Response>({
    url: '/api/auth/updateCurrentUser',
    params,
    showSuccessMessage: true,
    showErrorMessage: true
  })
}
