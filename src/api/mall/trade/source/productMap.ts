import request from '@/config/axios'

export interface TradeSourceProductMapVO {
  id?: number
  localSpuId: number
  localSkuId: number
  channel: string
  sourceUrl?: string
  offerId?: string
  specId?: string
  specText?: string
  costPrice?: number
  remark?: string
  status?: number
  saleMode?: string
  goodsSign?: string
  createTime?: string
}

export const getSourceProductMapPage = (params: any) => {
  return request.get({ url: '/trade/source-product-map/page', params })
}

export const getSourceProductMap = (id: number) => {
  return request.get({ url: '/trade/source-product-map/get?id=' + id })
}

export const createSourceProductMap = (data: TradeSourceProductMapVO) => {
  return request.post({ url: '/trade/source-product-map/create', data })
}

export const updateSourceProductMap = (data: TradeSourceProductMapVO) => {
  return request.put({ url: '/trade/source-product-map/update', data })
}

export const deleteSourceProductMap = (id: number) => {
  return request.delete({ url: '/trade/source-product-map/delete?id=' + id })
}

export interface TradeSourcePddParseResult {
  channel?: string
  sourceUrl?: string
  offerId?: string
  goodsSign?: string
  specId?: string
  specText?: string
  goodsName?: string
  thumbUrl?: string
  costPrice?: number
  mallName?: string
  salesTip?: string
}

/** 解析拼多多商品链接（进宝拉品） */
export const parsePddSourceUrl = (url: string) => {
  return request.post<TradeSourcePddParseResult>({
    url: '/trade/source-product-map/parse-pdd-url',
    data: { url }
  })
}

export interface TradeSourcePddSyncResult extends TradeSourcePddParseResult {
  localSpuId?: number
  localSkuId?: number
  mapId?: number
  reused?: boolean
}

/** 解析并同步到商城商品列表（创建 SPU/SKU + 货源映射） */
export const syncPddToMall = (url: string, forceRefresh = true) => {
  return request.post<TradeSourcePddSyncResult>({
    url: '/trade/source-product-map/sync-pdd-to-mall',
    data: { url, forceRefresh }
  })
}

export interface TradeSourcePddDiagnoseResult {
  clientIdMasked?: string
  configuredPid?: string
  pidQueryOk?: boolean
  apiPidList?: string[]
  configuredPidInList?: boolean
  message?: string
  rawError?: string
}

/** 诊断进宝 client_id / pid 是否匹配 */
export const diagnosePddSource = () => {
  return request.get<TradeSourcePddDiagnoseResult>({
    url: '/trade/source-product-map/pdd-diagnose'
  })
}
