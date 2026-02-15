import { AppRouteRecord } from '@/types/router'

export const permissionRoutes: AppRouteRecord = {
  path: '/permission',
  name: 'Permission',
  component: '/index/index',
  meta: {
    title: 'menus.permission.title',
    icon: 'ri:shield-keyhole-line',
    roles: ['SUPER']
  },
  children: [
    // {
    //   path: 'role',
    //   name: 'Role',
    //   component: '/permission/role',
    //   meta: {
    //     title: 'menus.permission.role',
    //     keepAlive: true,
    //     roles: ['SUPER']
    //   }
    // },
    {
      path: 'menu',
      name: 'Menu',
      component: '/permission/menu',
      meta: {
        title: 'menus.permission.menu',
        keepAlive: true,
        roles: ['SUPER'],
        authList: [
          { title: '新增', authMark: 'add' },
          { title: '编辑', authMark: 'edit' },
          { title: '删除', authMark: 'delete' }
        ]
      }
    }
    // {
    //   path: 'role-permission',
    //   name: 'RolePermission',
    //   component: '/permission/role-permission',
    //   meta: {
    //     title: 'menus.permission.rolePermission',
    //     keepAlive: true,
    //     roles: ['SUPER']
    //   }
    // }
  ]
}
