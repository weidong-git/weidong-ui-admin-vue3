import request from '@/config/axios'

export interface PetAdoptionListingVO {
  id: number
  userId: number
  userNickname?: string
  title: string
  species?: string
  breed?: string
  ageMonth?: number
  gender?: number
  region?: string
  description?: string
  picUrls?: string[]
  coverUrl?: string
  contactName?: string
  contactMobile?: string
  status: number
  rejectReason?: string
  createTime?: string
}

export const getPetAdoptionListingPage = (params: any) => {
  return request.get({ url: '/member/pet-adoption/page', params })
}

export const getPetAdoptionListing = (id: number) => {
  return request.get({ url: '/member/pet-adoption/get?id=' + id })
}

export const auditPetAdoptionListing = (data: { id: number; status: number; rejectReason?: string }) => {
  return request.put({ url: '/member/pet-adoption/audit', data })
}

export const deletePetAdoptionListing = (id: number) => {
  return request.delete({ url: '/member/pet-adoption/delete?id=' + id })
}
