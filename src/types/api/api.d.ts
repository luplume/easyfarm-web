/**
 * API 全局类型声明
 *
 * 在全局声明 Api 命名空间，无需导入即可使用
 */

import * as CommonTypes from './common'
import * as AuthTypes from './auth'
import * as SystemManageTypes from './system-manage'
import * as ProductTypes from './product'
import * as OrderTypes from './order'
import * as ShopTypes from './shop'
import * as FarmerTypes from './farmer'
import * as ConsumerTypes from './consumer'
import * as ContentOperationTypes from './content-operation'
import * as CartTypes from './cart'

declare global {
  namespace Api {
    export import Common = CommonTypes
    export import Auth = AuthTypes
    export import SystemManage = SystemManageTypes
    export import Product = ProductTypes
    export import Order = OrderTypes
    export import Shop = ShopTypes
    export import Farmer = FarmerTypes
    export import Consumer = ConsumerTypes
    export import ContentOperation = ContentOperationTypes
    export import Cart = CartTypes
  }
}

export {}
