import { AppRouteRecord } from '@/types/router'

export const farmerIntroRoutes: AppRouteRecord = {
  path: '/farmer-intro',
  name: 'FarmerIntro',
  component: '/farmer/intro',
  meta: {
    title: 'menus.farmer.intro',
    icon: 'ri:plant-line',
    roles: ['SUPER', 'ADMIN', 'CONSUMER', 'FARMER'],
    keepAlive: true
  }
}
