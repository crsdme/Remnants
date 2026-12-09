import type {
  AuthUser,
  CreateStoreResponse,
  EditStoreResponse,
  GetStoresResponse,
  GetStoreTeamCalendarResponse,
  RemoveStoresResponse,
} from '@remnant/shared'
import type {
  CreateStorePayload,
  EditStorePayload,
  GetStoresPayload,
  GetStoreTeamCalendarPayload,
  RemoveStoresPayload,
} from '@/types/'
import { mapStoreToDTO, mapWorkShiftToDTO } from '@/mappers/'
import * as CashregisterRepo from '@/repositories/cashregisters.repo'
import * as StoreRepo from '@/repositories/store.repo'
import * as UserAccessRepo from '@/repositories/user-access.repo'
import * as UsersRepo from '@/repositories/users.repo'
import * as WarehouseRepo from '@/repositories/warehouse.repo'
import * as WorkShiftRepo from '@/repositories/work-shift.repo'
import * as AuditLogsService from '@/services/audit-logs.service'
import { assertScopeAccess, getScopeIdsForUser, HttpError } from '@/utils'

export async function get({
  payload,
  user,
}: {
  payload: GetStoresPayload
  user: AuthUser
}): Promise<GetStoresResponse> {
  const access = await UserAccessRepo.getScopesByUserId(user.id)
  const scopeIds = getScopeIdsForUser(access, 'storeIds', user)

  const { items, total, page, pageSize } = await StoreRepo.list(payload, { scopeIds })

  return {
    status: 'success',
    code: 'STORES_FETCHED',
    message: 'Stores fetched',
    data: {
      items,
      pagination: {
        total,
        page,
        pageSize,
      },
    },
  }
}

async function assertResourceIds(warehouseIds: string[], cashregisterIds: string[]) {
  const uniqueWarehouseIds = [...new Set(warehouseIds)]
  if (uniqueWarehouseIds.length > 0) {
    const found = await WarehouseRepo.countActiveByIds(uniqueWarehouseIds)
    if (found !== uniqueWarehouseIds.length)
      throw new HttpError(400, 'Warehouse not found', 'WAREHOUSE_NOT_FOUND')
  }

  const uniqueCashregisterIds = [...new Set(cashregisterIds)]
  if (uniqueCashregisterIds.length > 0) {
    const found = await CashregisterRepo.countActiveByIds(uniqueCashregisterIds)
    if (found !== uniqueCashregisterIds.length)
      throw new HttpError(400, 'Cashregister not found', 'CASHREGISTER_NOT_FOUND')
  }
}

export async function create({
  payload,
  user,
}: {
  payload: CreateStorePayload
  user?: AuthUser
}): Promise<CreateStoreResponse> {
  await assertResourceIds(payload.warehouseIds, payload.cashregisterIds)

  const data = await StoreRepo.createOne(payload)

  await AuditLogsService.record({
    resourceType: 'store',
    resourceId: data._id.toString(),
    action: 'create',
    before: null,
    after: data,
    createdBy: user?.id,
  })

  return {
    status: 'success',
    code: 'STORE_CREATED',
    message: 'Store created',
    data: mapStoreToDTO(data),
  }
}

export async function edit({
  payload,
  user,
}: {
  payload: EditStorePayload
  user?: AuthUser
}): Promise<EditStoreResponse> {
  const { id } = payload

  await assertResourceIds(payload.warehouseIds, payload.cashregisterIds)

  const before = await StoreRepo.findById(id)
  const store = await StoreRepo.updateById(id, payload)

  if (!store)
    throw new HttpError(400, 'Store not edited', 'STORE_NOT_EDITED')

  await AuditLogsService.record({
    resourceType: 'store',
    resourceId: store._id.toString(),
    action: 'edit',
    before,
    after: store,
    createdBy: user?.id,
  })

  return {
    status: 'success',
    code: 'STORE_EDITED',
    message: 'Store edited',
    data: mapStoreToDTO(store),
  }
}

export async function remove({
  payload,
  user,
}: {
  payload: RemoveStoresPayload
  user?: AuthUser
}): Promise<RemoveStoresResponse> {
  for (const id of payload.ids) {
    const store = await StoreRepo.removeById(id)

    if (!store)
      throw new HttpError(400, 'Store not removed', 'STORE_NOT_REMOVED')

    await AuditLogsService.record({
      resourceType: 'store',
      resourceId: id,
      action: 'remove',
      before: store,
      after: null,
      createdBy: user?.id,
    })
  }

  return {
    status: 'success',
    code: 'STORES_REMOVED',
    message: 'Stores removed',
  }
}

function monthDateRange(year: number, month: number): { from: string, to: string } {
  const pad = (n: number) => String(n).padStart(2, '0')
  const lastDay = new Date(year, month, 0).getDate()
  return {
    from: `${year}-${pad(month)}-01`,
    to: `${year}-${pad(month)}-${pad(lastDay)}`,
  }
}

export async function getTeamCalendar({
  payload,
  user,
}: {
  payload: GetStoreTeamCalendarPayload
  user: AuthUser
}): Promise<GetStoreTeamCalendarResponse> {
  const { storeId, year, month } = payload

  const store = await StoreRepo.findById(storeId)
  if (!store || store.removed)
    throw new HttpError(404, 'Store not found', 'STORE_NOT_FOUND')

  const access = await UserAccessRepo.getScopesByUserId(user.id)
  assertScopeAccess(access, 'storeIds', storeId, {
    isAdmin: user.permissions.includes('other.admin'),
  })

  const userIds = await UserAccessRepo.listUserIdsByStoreId(storeId)
  const namedUsers = await UsersRepo.findNamesByIds(userIds)
  const nameById = new Map(namedUsers.map(user => [user.id, user.name]))
  const users = userIds
    .map(id => ({
      id,
      name: nameById.get(id) ?? id,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))

  const { from, to } = monthDateRange(year, month)
  const shifts = userIds.length > 0
    ? await WorkShiftRepo.listByUserIdsAndDateRange(userIds, from, to)
    : []

  return {
    status: 'success',
    code: 'STORE_TEAM_CALENDAR_FETCHED',
    message: 'Store team calendar fetched',
    data: {
      storeId,
      year,
      month,
      users,
      shifts: shifts.map(mapWorkShiftToDTO),
    },
  }
}
