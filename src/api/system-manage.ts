import request from '@/utils/http'
import { AppRouteRecord } from '@/types/router'

// 获取用户列表
export function fetchGetUserList(params: Api.SystemManage.UserSearchParams) {
  return request.get<Api.SystemManage.UserList>({
    url: '/api/user/page',
    params
  })
}

// 获取角色列表
export function fetchGetRoleList(params: Api.SystemManage.RoleSearchParams) {
  return request.get<Api.SystemManage.RoleList>({
    url: '/api/role/page',
    params
  })
}

// 获取菜单列表
export function fetchGetMenuList() {
  return request.get<AppRouteRecord[]>({
    url: '/api/v3/system/menus/simple'
  })
}

// 新增用户
export function fetchAddUser(params: Api.SystemManage.UserAddParams) {
  return request.post({
    url: '/api/user/add',
    params
  })
}

// 更新用户
export function fetchUpdateUser(params: Api.SystemManage.UserUpdateParams) {
  return request.put({
    url: '/api/user/update',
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
    url: `/api/role/${id}`
  })
}

// 删除用户
export function fetchDeleteUser(id: number) {
  return request.del({
    url: `/api/user/${id}`
  })
}
