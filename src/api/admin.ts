import request from '@/utils/http'

export function fetchAdminPage(params: Api.Admin.AdminQueryParams) {
  return request.get<Api.Common.PaginatedResponse<Api.Admin.AdminInfo>>({
    url: '/api/admins',
    params
  })
}

export function fetchAdminById(id: number) {
  return request.get<Api.Admin.AdminInfo>({
    url: `/api/admins/${id}`
  })
}

export function fetchCreateAdmin(params: Api.Admin.AdminCreateParams) {
  return request.post<void>({
    url: '/api/admins',
    params
  })
}

export function fetchUpdateAdmin(id: number, params: Api.Admin.AdminUpdateParams) {
  return request.put<void>({
    url: `/api/admins/${id}`,
    params
  })
}

export function fetchDeleteAdmin(id: number) {
  return request.del<void>({
    url: `/api/admins/${id}`
  })
}
