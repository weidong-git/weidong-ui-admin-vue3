import request from '@/config/axios'

export interface PetAdoptionApplyVO {
  id: number
  listingId: number
  listingTitle?: string
  userId: number
  userNickname?: string
  reason?: string
  contactName?: string
  contactMobile?: string
  status: number
  rejectReason?: string
  coolDownEndTime?: string
  createTime?: string
}

export const getPetAdoptionApplyPage = (params: any) => {
  return request.get({ url: '/member/pet-adoption-apply/page', params })
}

export const auditPetAdoptionApply = (data: { id: number; status: number; rejectReason?: string }) => {
  return request.put({ url: '/member/pet-adoption-apply/audit', data })
}
