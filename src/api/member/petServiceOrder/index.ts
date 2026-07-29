import request from '@/config/axios'

export interface PetServiceOrderVO {
  id: number
  userId: number
  userNickname?: string
  serviceType: number
  skuCode: string
  status: number
  appointDate?: string
  appointTimeStart?: string
  appointTimeEnd?: string
  region?: string
  detailAddress?: string
  accessNote?: string
  petIds?: number[]
  specialNote?: string
  priceFen: number
  couponId?: number
  discountPriceFen?: number
  originalPriceFen?: number
  refundStatus?: number
  payRefundId?: number
  photoUrls?: string[]
  rating?: number
  comment?: string
  createTime?: string
}

export const getPetServiceOrderPage = (params: any) => {
  return request.get({ url: '/member/pet-service-order/page', params })
}

export const getPetServiceOrderTodaySummary = () => {
  return request.get({ url: '/member/pet-service-order/today-summary' })
}

export const getPetServiceOrder = (id: number) => {
  return request.get({ url: '/member/pet-service-order/get?id=' + id })
}

export const updatePetServiceOrderStatus = (data: { id: number; status: number }) => {
  return request.put({ url: '/member/pet-service-order/update-status', data })
}

export const completePetServiceOrder = (data: { id: number; photoUrls: string[] }) => {
  return request.put({ url: '/member/pet-service-order/complete', data })
}

export const startPetServiceOrder = (id: number) => {
  return request.put({ url: '/member/pet-service-order/start?id=' + id })
}

export const reschedulePetServiceOrder = (data: {
  id: number
  appointDate: string
  appointTimeStart: string
  appointTimeEnd: string
}) => {
  return request.put({ url: '/member/pet-service-order/reschedule', data })
}

export const cancelPetServiceOrder = (data: { id: number; reason?: string }) => {
  return request.put({ url: '/member/pet-service-order/cancel', data })
}
