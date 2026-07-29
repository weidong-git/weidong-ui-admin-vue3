import request from '@/config/axios'

export interface TradePddCpsOrderVO {
  id?: number
  orderSn?: string
  goodsId?: string
  goodsName?: string
  goodsPrice?: number
  orderAmount?: number
  promotionAmount?: number
  orderStatus?: number
  orderCreateTime?: string
  orderPayTime?: string
  orderSettleTime?: string
  customParameters?: string
  memberUserId?: number
  createTime?: string
}

export const getPddCpsOrderPage = (params: any) => {
  return request.get({ url: '/trade/pdd-cps-order/page', params })
}

/** 从进宝拉取最近 N 天佣金订单 */
export const syncPddCpsOrders = (days = 7) => {
  return request.post({ url: '/trade/pdd-cps-order/sync?days=' + days })
}
