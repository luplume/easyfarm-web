/**
 * API 接口类型定义模块
 *
 * 提供所有后端接口的类型定义
 *
 * ## 主要功能
 *
 * - 通用类型（分页参数、响应结构等）
 * - 认证类型（登录、用户信息等）
 * - 系统管理类型（用户、角色等）
 * - 全局命名空间声明
 *
 * ## 使用场景
 *
 * - API 请求参数类型约束
 * - API 响应数据类型定义
 * - 接口文档类型同步
 *
 * ## 注意事项
 *
 * - 在 .vue 文件使用需要在 eslint.config.mjs 中配置 globals: { Api: 'readonly' }
 * - 使用全局命名空间，无需导入即可使用
 *
 * ## 使用方式
 *
 * ```typescript
 * const params: Api.Auth.LoginParams = { userName: 'admin', password: '123456' }
 * const response: Api.Auth.UserInfo = await fetchUserInfo()
 * ```
 *
 * @module types/api/api
 * @author Art Design Pro Team
 */

declare namespace Api {
  /** 通用类型 */
  namespace Common {
    /** 分页参数 */
    interface PaginationParams {
      /** 当前页码 */
      current: number
      /** 每页条数 */
      size: number
      /** 总条数 */
      total: number
    }

    /** 通用搜索参数 */
    type CommonSearchParams = Pick<PaginationParams, 'current' | 'size'>

    /** 分页响应基础结构 */
    interface PaginatedResponse<T = any> {
      records: T[]
      current: number
      size: number
      total: number
    }

    /** 通用响应结构 */
    interface Response<T = unknown> {
      /** 状态码 */
      code: number
      /** 消息 */
      message: string
      /** 数据 */
      data: T
    }

    /** 启用状态 */
    type EnableStatus = '1' | '2'
  }

  /** 认证类型 */
  namespace Auth {
    /** 登录参数 */
    interface LoginParams {
      username: string
      password: string
    }

    /** 登录响应 */
    interface LoginResponse {
      accessToken: string
      refreshToken: string
    }

    /** 用户信息 */
    interface UserInfo {
      id: string
      username: string
      email: string
      phone: string
      address: string
      avatar: string
      roles: string[]
    }

    /** 修改密码参数 */
    interface ChangePasswordParams {
      /** 当前密码 */
      oldPassword: string
      /** 新密码 */
      newPassword: string
    }

    /** 更新用户信息参数 */
    interface UpdateUserParams {
      /** 用户名 */
      username?: string
      /** 邮箱 */
      email?: string
      /** 手机号 */
      phone?: string
      /** 地址 */
      address?: string
      /** 性别 */
      sex?: string
      /** 昵称 */
      nikeName?: string
      /** 真实姓名 */
      realName?: string
      /** 个人介绍 */
      des?: string
    }
  }

  /** 系统管理类型 */
  namespace SystemManage {
    /** 用户列表 */
    type UserList = Api.Common.PaginatedResponse<UserListItem>

    /** 用户列表项 */
    interface UserListItem {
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

    /** 用户搜索参数 */
    type UserSearchParams = Partial<
      Pick<UserListItem, 'id' | 'username' | 'status'> & {
        /** 角色ID */
        roleId?: number
        /** 手机号 */
        phone?: string
        /** 邮箱 */
        email?: string
      } & Api.Common.CommonSearchParams
    >

    /** 新增用户参数 */
    interface UserAddParams {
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
    interface UserUpdateParams {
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

    /** 角色列表 */
    type RoleList = Api.Common.PaginatedResponse<RoleListItem>

    /** 角色列表项 */
    interface RoleListItem {
      id: number
      roleName: string
      roleCode: string
      description: string
      status: boolean
      createdTime: string
    }

    /** 角色搜索参数 */
    type RoleSearchParams = Partial<
      Pick<RoleListItem, 'id' | 'roleName' | 'roleCode' | 'description' | 'status'> &
        Api.Common.CommonSearchParams
    >

    /** 角色新增参数 */
    type RoleAddParams = Pick<RoleListItem, 'roleName' | 'roleCode' | 'description' | 'status'>

    /** 角色更新参数 */
    type RoleUpdateParams = RoleListItem

    /** 农户列表 */
    type FarmerList = Api.Common.PaginatedResponse<FarmerItem>

    /** 农户列表项 */
    interface FarmerItem {
      id: number
      userId: number
      realName: string
      idCard: string
      farmName: string
      farmAddress: string
      authFileUrl: string
      authStatus: number
      authTime: string
      createdTime: string
      updatedTime: string
    }

    /** 农户搜索参数 */
    type FarmerSearchParams = Partial<
      Pick<
        FarmerItem,
        'id' | 'userId' | 'realName' | 'idCard' | 'farmName' | 'farmAddress' | 'authStatus'
      > &
        Api.Common.CommonSearchParams
    >

    /** 农户新增参数 */
    type FarmerAddParams = Pick<
      FarmerItem,
      'userId' | 'realName' | 'idCard' | 'farmName' | 'farmAddress' | 'authFileUrl'
    >

    /** 农户更新参数 */
    type FarmerUpdateParams = FarmerItem

    /** 农户认证参数 */
    type FarmerAuthParams = Pick<
      FarmerItem,
      'userId' | 'realName' | 'idCard' | 'farmName' | 'farmAddress' | 'authFileUrl'
    >
  }
}
