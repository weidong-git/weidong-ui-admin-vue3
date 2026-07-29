import request from '@/config/axios'

export interface TradeSourcePurchaseVO {
  id?: number
  no?: string
  tradeOrderId?: number
  tradeOrderNo?: string
  tradeOrderItemId?: number
  localSpuId?: number
  localSkuId?: number
  spuName?: string
  picUrl?: string
  count?: number
  channel?: string
  sourceUrl?: string
  offerId?: string
  specId?: string
  specText?: string
  costPrice?: number
  receiverName?: string
  receiverMobile?: string
  receiverAreaName?: string
  receiverDetailAddress?: string
  status?: number
  sourceOrderNo?: string
  logisticsId?: number
  logisticsName?: string
  logisticsNo?: string
  purchasedTime?: string
  shippedTime?: string
  remark?: string
  createTime?: string
}

export const getSourcePurchasePage = (params: any) => {
  return request.get({ url: '/trade/source-purchase/page', params })
}

export const getSourcePurchase = (id: number) => {
  return request.get({ url: '/trade/source-purchase/get?id=' + id })
}

export const markSourcePurchased = (data: { id: number; sourceOrderNo?: string; remark?: string }) => {
  return request.put({ url: '/trade/source-purchase/mark-purchased', data })
}

export const shipSourcePurchase = (data: {
  id: number
  logisticsId: number
  logisticsNo: string
  sourceOrderNo?: string
  remark?: string
}) => {
  return request.put({ url: '/trade/source-purchase/ship', data })
}

export const cancelSourcePurchase = (id: number) => {
  return request.put({ url: '/trade/source-purchase/cancel?id=' + id })
}
