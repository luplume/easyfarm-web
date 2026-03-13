import request from '@/utils/http'
import { AppRouteRecord } from '@/types/router'

export function fetchGetMenuList() {
  return request.get<AppRouteRecord[]>({
    url: '/api/v3/system/menus/simple'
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
