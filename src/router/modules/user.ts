import { AppRouteRecord } from '@/types/router'

export const userRoutes: AppRouteRecord = {
  path: '/user',
  name: 'User',
  component: '/index/index',
  meta: {
    title: 'menus.user.title',
    icon: 'ri:user-3-line',
    roles: ['SUPER', 'ADMIN', 'FARMER', 'CONSUMER']
  },
  children: [
    {
      path: 'list',
      name: 'UserList',
      component: '/user/list',
      meta: {
        title: 'menus.user.list',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN']
      }
    },
    {
      path: 'role',
      name: 'Role',
      component: '/user/role',
      meta: {
        title: 'menus.user.role',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN']
      }
    },
    {
      path: 'admin',
      name: 'Admin',
      component: '/user/admin',
      meta: {
        title: 'menus.user.admin',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN']
      }
    },
    {
      path: 'user-center',
      name: 'UserCenter',
      component: '/user/user-center',
      meta: {
        title: 'menus.user.center',
        isHide: true,
        keepAlive: true,
        isHideTab: true
      }
    }
  ]
}
