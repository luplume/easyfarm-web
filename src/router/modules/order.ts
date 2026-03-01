import { AppRouteRecord } from '@/types/router'

export const orderRoutes: AppRouteRecord = {
  path: '/order',
  name: 'Order',
  component: '/index/index',
  meta: {
    title: 'menus.order.title',
    icon: 'ri:file-list-3-line',
    roles: ['SUPER', 'ADMIN', 'FARMER']
  },
  children: [
    {
      path: 'list',
      name: 'OrderList',
      component: '/order/list',
      meta: {
        title: 'menus.order.list',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN', 'FARMER']
      }
    }
  ]
}
