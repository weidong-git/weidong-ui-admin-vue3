import request from '@/config/axios'

export interface PetServiceTimeslotVO {
  id?: number
  serviceType: number
  startTime: string
  endTime: string
  sort?: number
  capacity?: number
  status?: number
  createTime?: string
}

export const getPetServiceTimeslotPage = (params: any) => {
  return request.get({ url: '/member/pet-service-timeslot/page', params })
}

export const getPetServiceTimeslot = (id: number) => {
  return request.get({ url: '/member/pet-service-timeslot/get?id=' + id })
}

export const createPetServiceTimeslot = (data: PetServiceTimeslotVO) => {
  return request.post({ url: '/member/pet-service-timeslot/create', data })
}

export const updatePetServiceTimeslot = (data: PetServiceTimeslotVO) => {
  return request.put({ url: '/member/pet-service-timeslot/update', data })
}

export const updatePetServiceTimeslotStatus = (data: { id: number; status: number }) => {
  return request.put({ url: '/member/pet-service-timeslot/update-status', data })
}

export const deletePetServiceTimeslot = (id: number) => {
  return request.delete({ url: '/member/pet-service-timeslot/delete?id=' + id })
}
