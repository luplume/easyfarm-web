import { AppRouteRecord } from '@/types/router'

export const shopRoutes: AppRouteRecord = {
  path: '/shop',
  name: 'Shop',
  component: '/index/index',
  meta: {
    title: 'menus.shop.title',
    icon: 'ri:store-2-line',
    roles: ['SUPER', 'ADMIN', 'FARMER']
  },
  children: [
    {
      path: 'list',
      name: 'ShopList',
      component: '/shop/list',
      meta: {
        title: 'menus.shop.list',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN']
      }
    },
    {
      path: 'my-shop',
      name: 'MyShop',
      component: '/shop/my-shop',
      meta: {
        title: 'menus.shop.myShop',
        keepAlive: true,
        roles: ['FARMER']
      }
    },
    {
      path: 'data',
      name: 'ShopData',
      component: '/shop/data',
      meta: {
        title: 'menus.shop.data',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN']
      }
    }
  ]
}
