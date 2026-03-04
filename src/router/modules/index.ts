import { AppRouteRecord } from '@/types/router'
import { dashboardRoutes } from './dashboard'
import { userRoutes } from './user'
import { farmerRoutes } from './farmer'
import { farmerIntroRoutes } from './farmer-intro'
import { shopRoutes } from './shop'
import { productRoutes } from './product'
import { orderRoutes } from './order'
// import { contentRoutes } from './content'
// import { statisticsRoutes } from './statistics'
import { permissionRoutes } from './permission'
// import { resultRoutes } from './result'
// import { exceptionRoutes } from './exception'

export const routeModules: AppRouteRecord[] = [
  dashboardRoutes,
  farmerIntroRoutes,
  userRoutes,
  farmerRoutes,
  shopRoutes,
  productRoutes,
  orderRoutes,
  // contentRoutes,
  // statisticsRoutes,
  permissionRoutes
  // resultRoutes
  // exceptionRoutes
]
