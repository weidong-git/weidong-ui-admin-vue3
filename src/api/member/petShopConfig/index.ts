import request from '@/config/axios'

export interface PetShopConfigVO {
  id?: number
  configKey: string
  configValue?: string
  remark?: string
  createTime?: string
  updateTime?: string
}

export const getPetShopConfigPage = (params: any) => {
  return request.get({ url: '/member/pet-shop-config/page', params })
}

export const getPetShopConfig = (id: number) => {
  return request.get({ url: '/member/pet-shop-config/get?id=' + id })
}

export const createPetShopConfig = (data: PetShopConfigVO) => {
  return request.post({ url: '/member/pet-shop-config/create', data })
}

export const updatePetShopConfig = (data: PetShopConfigVO) => {
  return request.put({ url: '/member/pet-shop-config/update', data })
}
