import type {
  StoreDTO,
} from '@remnant/shared'
import type { z } from 'zod'
import type { storeDBSchema } from '../schemas'
import {
  createStoreSchema,
  editStoreSchema,
  getStoresSchema,
  getStoreTeamCalendarSchema,
  removeStoresSchema,
} from '@remnant/shared'

export type StoreDB = z.infer<typeof storeDBSchema>

export type GetStoresPayload = z.output<typeof getStoresSchema>
export function parseGetStores(x: unknown): GetStoresPayload {
  return getStoresSchema.parse(x)
}

export type CreateStorePayload = z.output<typeof createStoreSchema>
export function parseCreateStore(x: unknown): CreateStorePayload {
  return createStoreSchema.parse(x)
}

export type EditStorePayload = z.output<typeof editStoreSchema>
export function parseEditStore(x: unknown): EditStorePayload {
  return editStoreSchema.parse(x)
}

export type RemoveStoresPayload = z.output<typeof removeStoresSchema>
export function parseRemoveStores(x: unknown): RemoveStoresPayload {
  return removeStoresSchema.parse(x)
}

export type GetStoreTeamCalendarPayload = z.output<typeof getStoreTeamCalendarSchema>
export function parseGetStoreTeamCalendar(x: unknown): GetStoreTeamCalendarPayload {
  return getStoreTeamCalendarSchema.parse(x)
}

export type GetStoresRepoPayload = GetStoresPayload
export interface GetStoresRepoResult { items: StoreDTO[], total: number, page: number, pageSize: number }

export type CreateStoreRepoPayload = CreateStorePayload

export type EditStoreRepoPayload = EditStorePayload
