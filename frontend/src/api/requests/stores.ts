import type {
  CreateStoreRequest,
  CreateStoreResponse,
  EditStoreRequest,
  EditStoreResponse,
  GetStoresRequest,
  GetStoresResponse,
  GetStoreTeamCalendarRequest,
  GetStoreTeamCalendarResponse,
  RemoveStoresRequest,
  RemoveStoresResponse,
} from '@remnant/shared'
import { api } from '@/api/instance'

export async function getStores(params: GetStoresRequest) {
  return api.get<GetStoresResponse>('stores/get', { params })
}

export async function getStoreTeamCalendar(params: GetStoreTeamCalendarRequest) {
  return api.get<GetStoreTeamCalendarResponse>('stores/team-calendar', { params })
}

export async function createStore(params: CreateStoreRequest) {
  return api.post<CreateStoreResponse>('stores/create', { ...params })
}

export async function editStore(params: EditStoreRequest) {
  return api.post<EditStoreResponse>('stores/edit', params)
}

export async function removeStore(params: RemoveStoresRequest) {
  return api.post<RemoveStoresResponse>('stores/remove', params)
}
