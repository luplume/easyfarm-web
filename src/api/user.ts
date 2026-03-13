import request from '@/utils/http'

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

export function fetchGetCurrentUserInfo() {
  return request.get<Api.Auth.UserInfo>({
    url: '/api/users/me'
  })
}

export function fetchUpdateCurrentUser(params: Api.Auth.UpdateCurrentUserParams) {
  return request.put<Api.Common.Response>({
    url: '/api/users/me',
    params,
    showSuccessMessage: false,
    showErrorMessage: true
  })
}

export function fetchChangePassword(params: Api.Auth.ChangePasswordParams) {
  return request.put<Api.Common.Response>({
    url: '/api/users/me/password',
    params,
    showSuccessMessage: false,
    showErrorMessage: true
  })
}
