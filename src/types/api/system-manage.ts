/**
 * 系统管理类型模块
 *
 * @module types/api/system-manage
 */

import type { CommonSearchParams, PaginatedResponse } from './common'

/** 用户列表项 */
export interface UserListItem {
  id: number
  username: string
  gender: string
  nickName: string
  phone: string
  email: string
  avatar: string
  status: string
  roles: Array<{
    id: number
    code: string
    name: string
    description: string
  }>
  createBy: string
  createdTime: string
  updateBy: string
  updatedTime: string
}

/** 用户列表 */
export type UserList = PaginatedResponse<UserListItem>

/** 用户搜索参数 */
export type UserSearchParams = Partial<
  Pick<UserListItem, 'id' | 'username' | 'status'> & {
    /** 角色ID */
    roleId?: number
    /** 手机号 */
    phone?: string
    /** 邮箱 */
    email?: string
  } & CommonSearchParams
>

/** 新增用户参数 */
export interface UserAddParams {
  /** 用户名 */
  username: string
  /** 密码 */
  password: string
  /** 邮箱 */
  email?: string
  /** 手机号 */
  phone: string
  /** 性别 */
  gender: string
  /** 昵称 */
  nickName?: string
  /** 头像 */
  avatar?: string
  /** 状态 */
  status?: string
  /** 角色列表 */
  role: string[]
}

/** 更新用户参数 */
export interface UserUpdateParams {
  /** 用户ID */
  id: number
  /** 用户名 */
  username?: string
  /** 邮箱 */
  email?: string
  /** 手机号 */
  phone?: string
  /** 性别 */
  gender?: string
  /** 昵称 */
  nickName?: string
  /** 头像 */
  avatar?: string
  /** 状态 */
  status?: string
  /** 角色列表 */
  role?: string[]
}

/** 角色列表项 */
export interface RoleListItem {
  id: number
  roleName: string
  roleCode: string
  description: string
  status: number
  createdTime: string
}

/** 角色列表 */
export type RoleList = PaginatedResponse<RoleListItem>

/** 角色搜索参数 */
export type RoleSearchParams = Partial<
  Pick<RoleListItem, 'id' | 'roleName' | 'roleCode' | 'description' | 'status'> & CommonSearchParams
>

/** 角色新增参数 */
export interface RoleAddParams {
  roleName: string
  roleCode: string
  description?: string
  status?: number
}

/** 角色更新参数 */
export interface RoleUpdateParams {
  id?: number
  roleName?: string
  roleCode?: string
  description?: string
  status?: number
}
