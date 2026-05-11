import { AppRouteRecord } from '@/types/router'

export const traceRoutes: AppRouteRecord = {
  path: '/trace',
  name: 'Trace',
  component: '/index/index',
  meta: {
    title: 'menus.trace.title',
    icon: 'ri:qr-code-line',
    roles: ['SUPER', 'ADMIN', 'FARMER']
  },
  children: [
    {
      path: 'list',
      name: 'TraceList',
      component: '/trace/list',
      meta: {
        title: 'menus.trace.list',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN', 'FARMER']
      }
    },
    {
      path: 'add',
      name: 'TraceAdd',
      component: '/trace/add',
      meta: {
        title: 'menus.trace.add',
        keepAlive: false,
        roles: ['FARMER']
      }
    },
    {
      path: 'detail/:id',
      name: 'TraceDetail',
      component: '/trace/detail',
      meta: {
        title: 'menus.trace.detail',
        isHide: true,
        keepAlive: false,
        roles: ['SUPER', 'ADMIN', 'FARMER']
      }
    },
    {
      path: 'audit',
      name: 'TraceAudit',
      component: '/trace/audit',
      meta: {
        title: 'menus.trace.audit',
        keepAlive: true,
        roles: ['SUPER', 'ADMIN']
      }
    }
  ]
}
