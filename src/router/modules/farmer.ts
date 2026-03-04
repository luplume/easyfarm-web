import { AppRouteRecord } from '@/types/router'

export const farmerRoutes: AppRouteRecord = {
  path: '/farmer',
  name: 'Farmer',
  component: '/index/index',
  meta: {
    title: 'menus.farmer.title',
    icon: 'ri:user-3-line',
    roles: ['SUPER', 'ADMIN']
  },
  children: [
    {
      path: 'list',
      name: 'FarmerList',
      component: '/farmer/list',
      meta: {
        title: 'menus.farmer.list',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN']
      }
    },
    {
      path: 'audit',
      name: 'FarmerAudit',
      component: '/farmer/audit',
      meta: {
        title: 'menus.farmer.audit',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN']
      }
    }
  ]
}
