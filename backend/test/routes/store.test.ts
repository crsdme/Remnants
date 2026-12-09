import { parseResponse } from 'test/helpers/parse-response'
import {
  createStoreResponseSchema,
  createWarehousesResponseSchema,
  getStoresResponseSchema,
  getStoreTeamCalendarResponseSchema,
} from '@remnant/shared'
import { afterEach, describe, expect, it } from 'vitest'
import * as UserAccessRepo from '@/repositories/user-access.repo'
import * as StoreFactory from '../factories/store.factory'
import * as WarehouseFactory from '../factories/warehouse.factory'

describe('store API', () => {
  afterEach(async () => {
    await StoreFactory.removeAll()
    await WarehouseFactory.removeAll()
  })

  describe('Get Stores', () => {
    it('Schema validation', async () => {
      const warehouseResponse = await WarehouseFactory.create({
        names: {
          en: 'Warehouse 1',
          ru: 'Warehouse 1',
        },
        priority: 1,
        active: true,
      })
      const warehouse = parseResponse(createWarehousesResponseSchema, warehouseResponse)

      const storeResponse = await StoreFactory.create({
        names: {
          en: 'Store 1',
          ru: 'Store 1',
        },
        priority: 1,
        active: true,
        warehouseIds: [warehouse.data.id],
        cashregisterIds: [],
      })
      const storeResponseParsed = parseResponse(createStoreResponseSchema, storeResponse)

      const response = await StoreFactory.get()
      const parsed = parseResponse(getStoresResponseSchema, response)

      expect(parsed.data.items.length).toBeGreaterThan(0)
      expect(parsed.data.pagination.total).toBeGreaterThan(0)

      const found = parsed.data.items.find(item => item.id === storeResponseParsed.data.id)

      expect(found).toBeDefined()
      expect(found).toMatchObject({
        id: storeResponseParsed.data.id,
        names: {
          en: 'Store 1',
          ru: 'Store 1',
        },
        priority: 1,
        active: true,
        warehouseIds: [warehouse.data.id],
        cashregisterIds: [],
        siteIds: [],
        expenseCategoryIds: [],
        deliveryServiceIds: [],
        orderSourceIds: [],
        orderStatusIds: [],
      })
    })
  })

  describe('Team calendar', () => {
    it('returns users with store access and empty shifts', async () => {
      const storeResponse = await StoreFactory.create({
        names: { en: 'Pickup', ru: 'Pickup' },
        priority: 1,
        active: true,
        warehouseIds: [],
        cashregisterIds: [],
      })
      const store = parseResponse(createStoreResponseSchema, storeResponse)
      const userId = '00000000-0000-4000-8000-000000000001'

      await UserAccessRepo.upsertForUser(userId, {
        storeIds: [store.data.id],
        warehouses: [],
        cashregisters: [],
      })

      const now = new Date()
      const response = await StoreFactory.getTeamCalendar({
        storeId: store.data.id,
        year: now.getFullYear(),
        month: now.getMonth() + 1,
      })
      const parsed = parseResponse(getStoreTeamCalendarResponseSchema, response)

      expect(parsed.data.storeId).toBe(store.data.id)
      expect(parsed.data.users.some(user => user.id === userId)).toBe(true)
      expect(Array.isArray(parsed.data.shifts)).toBe(true)
    })
  })
})
