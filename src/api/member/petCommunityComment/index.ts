import request from '@/config/axios'

export interface PetCommunityCommentVO {
  id: number
  postId: number
  userId: number
  userNickname?: string
  content?: string
  createTime?: string
}

export const getPetCommunityCommentPage = (params: any) => {
  return request.get({ url: '/member/pet-community-comment/page', params })
}

export const deletePetCommunityComment = (id: number) => {
  return request.delete({ url: '/member/pet-community-comment/delete?id=' + id })
}
