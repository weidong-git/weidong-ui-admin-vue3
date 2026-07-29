import request from '@/config/axios'

export interface PetProfileVO {
  id: number
  userId: number
  userNickname?: string
  name: string
  species: number
  breed?: string
  gender?: number
  birthday?: string
  weightKg?: number
  avatarUrl?: string
  vaccinated?: boolean
  createTime?: string
}

export const getPetProfilePage = (params: any) => {
  return request.get({ url: '/member/pet-profile/page', params })
}

export const getPetProfile = (id: number) => {
  return request.get({ url: '/member/pet-profile/get?id=' + id })
}

export const deletePetProfile = (id: number) => {
  return request.delete({ url: '/member/pet-profile/delete?id=' + id })
}
