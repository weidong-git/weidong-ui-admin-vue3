import request from '@/config/axios'

export interface PetCommunityReportVO {
  id: number
  postId: number
  postContent?: string
  postUserId?: number
  postUserNickname?: string
  userId: number
  userNickname?: string
  reasonType: number
  reasonTypeName?: string
  reasonText?: string
  status: number
  handleRemark?: string
  createTime?: string
}

export const getPetCommunityReportPage = (params: any) => {
  return request.get({ url: '/member/pet-community-report/page', params })
}

export const handlePetCommunityReport = (data: {
  id: number
  status: number
  handleRemark?: string
  hidePost?: boolean
}) => {
  return request.put({ url: '/member/pet-community-report/handle', data })
}
