import request from '@/config/axios'

export interface PetPointRedeemItemVO {
  id?: number
  name: string
  pointCost: number
  couponTemplateId: number
  stock?: number
  status?: number
  sort?: number
  createTime?: string
}

export const getPetPointRedeemItemPage = (params: any) => {
  return request.get({ url: '/member/pet-point-redeem/page', params })
}

export const getPetPointRedeemItem = (id: number) => {
  return request.get({ url: '/member/pet-point-redeem/get?id=' + id })
}

export const createPetPointRedeemItem = (data: PetPointRedeemItemVO) => {
  return request.post({ url: '/member/pet-point-redeem/create', data })
}

export const updatePetPointRedeemItem = (data: PetPointRedeemItemVO) => {
  return request.put({ url: '/member/pet-point-redeem/update', data })
}

export const updatePetPointRedeemItemStatus = (data: { id: number; status: number }) => {
  return request.put({ url: '/member/pet-point-redeem/update-status', data })
}

export const deletePetPointRedeemItem = (id: number) => {
  return request.delete({ url: '/member/pet-point-redeem/delete?id=' + id })
}
