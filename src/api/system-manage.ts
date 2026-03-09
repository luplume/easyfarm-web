import request from '@/utils/http'
import { AppRouteRecord } from '@/types/router'

// 获取菜单列表
export function fetchGetMenuList() {
  return request.get<AppRouteRecord[]>({
    url: '/api/v3/system/menus/simple'
  })
}

// 获取用户列表
export function fetchGetUserList(params: Api.SystemManage.UserSearchParams) {
  return request.get<Api.SystemManage.UserList>({
    url: '/api/users',
    params
  })
}

// 新增用户
export function fetchAddUser(params: Api.SystemManage.UserAddParams) {
  return request.post({
    url: '/api/users',
    params
  })
}

// 更新用户
export function fetchUpdateUser(id: number, params: Api.SystemManage.UserUpdateParams) {
  return request.put({
    url: `/api/users/${id}`,
    params
  })
}

// 删除用户
export function fetchDeleteUser(id: number) {
  return request.del({
    url: `/api/users/${id}`
  })
}

// 获取角色列表
export function fetchGetRoleList(params: Api.SystemManage.RoleSearchParams) {
  return request.get<Api.SystemManage.RoleList>({
    url: '/api/role/page',
    params
  })
}

// 新增角色
export function fetchAddRole(params: Api.SystemManage.RoleAddParams) {
  return request.post({
    url: '/api/role/add',
    params
  })
}

// 更新角色
export function fetchUpdateRole(params: Api.SystemManage.RoleUpdateParams) {
  return request.put({
    url: '/api/role/update',
    params
  })
}

// 删除角色
export function fetchDeleteRole(id: number) {
  return request.del({
    url: `/api/role/delete/${id}`
  })
}

// 获取农户列表
export function fetchGetFarmerList(params: Api.SystemManage.FarmerSearchParams) {
  return request.get<Api.SystemManage.FarmerList>({
    url: '/api/farmer/page',
    params
  })
}

// 获取农户详情
export function fetchGetFarmerById(id: number) {
  return request.get<Api.SystemManage.FarmerItem>({
    url: `/api/farmer/getById/${id}`
  })
}

// 新增农户
export function fetchAddFarmer(params: Api.SystemManage.FarmerAddParams) {
  return request.post({
    url: '/api/farmer/add',
    params
  })
}

// 更新农户
export function fetchUpdateFarmer(params: Api.SystemManage.FarmerUpdateParams) {
  return request.put({
    url: '/api/farmer/update',
    params
  })
}

// 删除农户
export function fetchDeleteFarmer(id: number) {
  return request.del({
    url: `/api/farmer/delete/${id}`
  })
}

// 提交农户认证
export function fetchFarmerAuth(params: Api.SystemManage.FarmerAuthParams) {
  return request.post({
    url: '/api/farmer/auth',
    params
  })
}

// 审核农户认证
export function fetchFarmerAudit(id: number, status: number, remark?: string) {
  return request.put({
    url: `/api/farmer/audit/${id}`,
    params: { status, remark },
    data: {}
  })
}

// 获取当前用户信息
export function fetchGetCurrentUserInfo() {
  return request.get<Api.Auth.UserInfo>({
    url: '/api/users/me'
  })
}

// 修改密码
export function fetchChangePassword(params: Api.Auth.ChangePasswordParams) {
  return request.put<Api.Common.Response>({
    url: '/api/users/me/password',
    params,
    showSuccessMessage: true,
    showErrorMessage: true
  })
}

// 更新当前用户信息
export function fetchUpdateCurrentUser(params: Api.Auth.UpdateCurrentUserParams) {
  return request.put<Api.Common.Response>({
    url: '/api/users/me',
    params,
    showSuccessMessage: true,
    showErrorMessage: true
  })
}
