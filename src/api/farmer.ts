import request from '@/utils/http'

export function fetchFarmerPage(params: Api.Farmer.FarmerQueryParams) {
  return request.get<Api.Common.PaginatedResponse<Api.Farmer.FarmerInfo>>({
    url: '/api/farmers',
    params
  })
}

export function fetchFarmerById(id: number) {
  return request.get<Api.Farmer.FarmerInfo>({
    url: `/api/farmers/${id}`
  })
}

export function fetchCreateFarmer(params: Api.Farmer.FarmerCreateParams) {
  return request.post<void>({
    url: '/api/farmers',
    params
  })
}

export function fetchUpdateFarmer(id: number, params: Api.Farmer.FarmerUpdateParams) {
  return request.put<void>({
    url: `/api/farmers/${id}`,
    params
  })
}

export function fetchDeleteFarmer(id: number) {
  return request.del<void>({
    url: `/api/farmers/${id}`
  })
}

export function fetchFarmerAuth(params: Api.Farmer.FarmerAuthParams) {
  return request.post<void>({
    url: '/api/farmers/auth',
    params
  })
}

export function fetchFarmerAudit(id: number, params: Api.Farmer.FarmerAuditParams) {
  return request.put<void>({
    url: `/api/farmers/${id}/audit`,
    params
  })
}

export function fetchToggleFarmerStatus(id: number, params: Api.Farmer.FarmerToggleStatusParams) {
  return request.put<void>({
    url: `/api/farmers/${id}/toggle-status`,
    params
  })
}

export function fetchCurrentFarmer() {
  return request.get<Api.Farmer.FarmerInfo>({
    url: '/api/farmers/current'
  })
}
