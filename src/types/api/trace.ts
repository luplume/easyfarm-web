/**
 * 溯源类型模块
 *
 * @module types/api/trace
 */

import type { CommonSearchParams, PaginatedResponse } from './common'

/** 溯源记录列表项 */
export interface TraceListItem {
  id: number
  traceCode: string
  productId: number
  productName: string
  productCode: string
  batchNo: string
  qrCodeUrl?: string
  status: number
  auditStatus: number
  auditRemark?: string
  createdTime: string
  updatedTime: string
  farmerId: number
  farmerName: string
}

/** 溯源记录列表 */
export type TraceList = PaginatedResponse<TraceListItem>

/** 溯源记录搜索参数 */
export type TraceSearchParams = Partial<
  Pick<TraceListItem, 'id' | 'traceCode' | 'productId' | 'status' | 'auditStatus' | 'farmerId'> &
    CommonSearchParams & {
      currentRole?: string
    }
>

/** 产地信息 */
export interface OriginInfo {
  originName: string
  originAddress: string
  originImages?: string[]
  originLocation?: string
}

/** 种植信息 */
export interface PlantInfo {
  plantMethod: string
  sowDate: string
  harvestDate: string
  fertilizer?: string
  pesticide?: string
}

/** 溯源录入参数 */
export interface TraceAddParams {
  productId: number
  batchNo: string
  originInfo: OriginInfo
  plantInfo: PlantInfo
  remark?: string
}

/** 溯源更新参数 */
export interface TraceUpdateParams {
  id: number
  originInfo?: Partial<OriginInfo>
  plantInfo?: Partial<PlantInfo>
  remark?: string
}

/** 溯源详情 */
export interface TraceDetail extends TraceListItem {
  originInfo: OriginInfo
  plantInfo: PlantInfo
  remark?: string
  productImage?: string
  productTags?: Array<{ name: string; type: string }>
  productOrigin?: string
  productHarvestDate?: string
  productGrowthCycle?: string
}

/** 溯源时间轴项 */
export interface TraceTimelineItem {
  title: string
  desc?: string
  time: string
  location?: string
  images?: string[]
  type: 'origin' | 'plant' | 'harvest'
  active: boolean
}

/** 溯源结果数据 */
export interface TraceResultData {
  verifyStatus: string
  verifyDesc: string
  traceCode: string
  product: {
    name: string
    batchNo: string
    image: string
    origin: string
    harvestDate: string
    growthCycle: string
    tags: Array<{ name: string; type: string }>
  }
  timeline: TraceTimelineItem[]
  footer: string
}
