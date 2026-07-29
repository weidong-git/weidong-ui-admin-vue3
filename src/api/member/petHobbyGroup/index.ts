import request from '@/config/axios'

export interface PetHobbyGroupVO {
  id?: number
  name: string
  category?: string
  region?: string
  notice?: string
  coverUrl?: string
  joinQrUrl?: string
  memberCount?: number
  maxMembers?: number
  status?: number
  muteAll?: boolean
  createTime?: string
}

export interface PetHobbyGroupMemberVO {
  id?: number
  groupId: number
  userId: number
  nickname?: string
  avatar?: string
  mobile?: string
  muted?: boolean
  createTime?: string
}

export const getPetHobbyGroupPage = (params: any) => {
  return request.get({ url: '/member/pet-hobby-group/page', params })
}

export const getPetHobbyGroup = (id: number) => {
  return request.get({ url: '/member/pet-hobby-group/get?id=' + id })
}

export const createPetHobbyGroup = (data: PetHobbyGroupVO) => {
  return request.post({ url: '/member/pet-hobby-group/create', data })
}

export const updatePetHobbyGroup = (data: PetHobbyGroupVO) => {
  return request.put({ url: '/member/pet-hobby-group/update', data })
}

export const updatePetHobbyGroupStatus = (data: { id: number; status: number }) => {
  return request.put({ url: '/member/pet-hobby-group/update-status', data })
}

export const deletePetHobbyGroup = (id: number) => {
  return request.delete({ url: '/member/pet-hobby-group/delete?id=' + id })
}

export const getPetHobbyGroupMemberList = (groupId: number) => {
  return request.get({ url: '/member/pet-hobby-group/member/list?groupId=' + groupId })
}

export const kickPetHobbyGroupMember = (groupId: number, userId: number) => {
  return request.delete({
    url: `/member/pet-hobby-group/member/kick?groupId=${groupId}&userId=${userId}`
  })
}

export const updatePetHobbyGroupMuteAll = (data: { id: number; muteAll: boolean }) => {
  return request.put({ url: '/member/pet-hobby-group/mute-all', data })
}

export const updatePetHobbyGroupMemberMute = (data: {
  groupId: number
  userId: number
  muted: boolean
}) => {
  return request.put({ url: '/member/pet-hobby-group/member/mute', data })
}
