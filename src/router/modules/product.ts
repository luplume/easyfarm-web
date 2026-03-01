import { AppRouteRecord } from '@/types/router'

export const productRoutes: AppRouteRecord = {
  path: '/product',
  name: 'Product',
  component: '/index/index',
  meta: {
    title: 'menus.product.title',
    icon: 'ri:shopping-bag-line',
    roles: ['SUPER', 'ADMIN', 'FARMER']
  },
  children: [
    {
      path: 'list',
      name: 'ProductList',
      component: '/product/list',
      meta: {
        title: 'menus.product.list',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN', 'FARMER']
      }
    },
    {
      path: 'category',
      name: 'Category',
      component: '/product/category',
      meta: {
        title: 'menus.product.category',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN']
      }
    },
    {
      path: 'data',
      name: 'ProductData',
      component: '/product/data',
      meta: {
        title: 'menus.product.data',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN']
      }
    }
  ]
}
