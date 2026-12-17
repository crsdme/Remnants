import type {
  CreateStoreRequest,
  EditStoreRequest,
  GetStoresRequest,
  GetStoreTeamCalendarRequest,
  RemoveStoresRequest,
} from '@remnant/shared'
import request from 'supertest'
import app from '@/index'
import { StoreModel } from '@/models/store.model'

export async function create(params: CreateStoreRequest): Promise<unknown> {
  const response = await request(app).post('/api/stores/create').send(params)

  return response.body
}

export async function get(params?: GetStoresRequest): Promise<unknown> {
  if (!params) {
    params = {
      pagination: {
        current: 1,
        pageSize: 10,
      },
    }
  }

  const response = await request(app).get('/api/stores/get').query(params)

  return response.body
}

export async function edit(params: EditStoreRequest): Promise<unknown> {
  const response = await request(app).post('/api/stores/edit').send(params)

  return response.body
}

export async function remove(params: RemoveStoresRequest): Promise<unknown> {
  const response = await request(app).post('/api/stores/remove').send(params)

  return response.body
}

export async function removeAll(): Promise<unknown> {
  const response = await StoreModel.deleteMany({})

  return response
}

export async function getTeamCalendar(params: GetStoreTeamCalendarRequest): Promise<unknown> {
  const response = await request(app).get('/api/stores/team-calendar').query(params)

  return response.body
}
