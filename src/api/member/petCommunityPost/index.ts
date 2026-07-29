import request from '@/config/axios'

export interface PetCommunityPostVO {
  id: number
  userId: number
  userNickname?: string
  petId?: number
  content?: string
  picUrls?: string[]
  videoUrl?: string
  coverUrl?: string
  likeCount?: number
  status: number
  createTime?: string
}

export const getPetCommunityPostPage = (params: any) => {
  return request.get({ url: '/member/pet-community-post/page', params })
}

export const getPetCommunityPost = (id: number) => {
  return request.get({ url: '/member/pet-community-post/get?id=' + id })
}

export const updatePetCommunityPostStatus = (data: { id: number; status: number }) => {
  return request.put({ url: '/member/pet-community-post/update-status', data })
}

export const deletePetCommunityPost = (id: number) => {
  return request.delete({ url: '/member/pet-community-post/delete?id=' + id })
}
