import request from '@/utils/http'
import { AppRouteRecord } from '@/types/router'

// 获取用户列表
export function fetchGetUserList(params: Api.SystemManage.UserSearchParams) {
  return request.get<Api.SystemManage.UserList>({
    url: '/user/page',
    params
  })
}

// 获取角色列表
export function fetchGetRoleList(params: Api.SystemManage.RoleSearchParams) {
  return request.get<Api.SystemManage.RoleList>({
    url: '/role/list',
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
export function fetchAddUser(data: Api.SystemManage.UserAddParams) {
  return request.post({
    url: '/user/add',
    data
  })
}

// 更新用户
export function fetchUpdateUser(data: Api.SystemManage.UserUpdateParams) {
  return request.put({
    url: '/user/update',
    data
  })
}
