import request from '@/utils/http'
import { AppRouteRecord } from '@/types/router'

export function fetchGetMenuList() {
  return request.get<AppRouteRecord[]>({
    url: '/api/v3/system/menus/simple'
  })
}

export function fetchGetUserList(params: Api.SystemManage.UserSearchParams) {
  return request.get<Api.SystemManage.UserList>({
    url: '/api/users',
    params
  })
}

export function fetchAddUser(params: Api.SystemManage.UserAddParams) {
  return request.post({
    url: '/api/users',
    params
  })
}

export function fetchUpdateUser(id: number, params: Api.SystemManage.UserUpdateParams) {
  return request.put({
    url: `/api/users/${id}`,
    params
  })
}

export function fetchDeleteUser(id: number) {
  return request.del({
    url: `/api/users/${id}`
  })
}

export function fetchGetRoleList(params: Api.SystemManage.RoleSearchParams) {
  return request.get<Api.SystemManage.RoleList>({
    url: '/api/roles',
    params
  })
}

export function fetchGetRoleAll() {
  return request.get<Api.SystemManage.RoleListItem[]>({
    url: '/api/roles/list'
  })
}

export function fetchAddRole(params: Api.SystemManage.RoleAddParams) {
  return request.post({
    url: '/api/roles',
    params
  })
}

export function fetchUpdateRole(id: number, params: Api.SystemManage.RoleUpdateParams) {
  return request.put({
    url: `/api/roles/${id}`,
    params
  })
}

export function fetchDeleteRole(id: number) {
  return request.del({
    url: `/api/roles/${id}`
  })
}

export function fetchGetCurrentUserInfo() {
  return request.get<Api.Auth.UserInfo>({
    url: '/api/users/me'
  })
}

export function fetchChangePassword(params: Api.Auth.ChangePasswordParams) {
  return request.put<Api.Common.Response>({
    url: '/api/users/me/password',
    params,
    showSuccessMessage: true,
    showErrorMessage: true
  })
}

export function fetchUpdateCurrentUser(params: Api.Auth.UpdateCurrentUserParams) {
  return request.put<Api.Common.Response>({
    url: '/api/users/me',
    params,
    showSuccessMessage: true,
    showErrorMessage: true
  })
}
