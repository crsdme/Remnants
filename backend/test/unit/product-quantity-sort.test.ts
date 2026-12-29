import type { AuthUser } from '@remnant/shared'
import type { PipelineStage } from 'mongoose'
import { getProductSchema } from '@remnant/shared'
import { describe, expect, it, vi } from 'vitest'

import * as ProductRepository from '@/repositories/products.repo'
import * as UserAccessRepo from '@/repositories/user-access.repo'
import * as ProductService from '@/services/product.service'

const { mockAggregate } = vi.hoisted(() => ({
  mockAggregate: vi.fn<(__pipeline: PipelineStage[]) => { exec: () => Promise<unknown> }>(),
}))

vi.mock('@/models', () => ({
  ProductModel: {
    aggregate: mockAggregate,
  },
}))

vi.mock('@/repositories/user-access.repo', () => ({
  getScopesByUserId: vi.fn(),
}))

vi.mock('@/services/user.service', () => ({
  checkPermission: vi.fn().mockResolvedValue(false),
}))

vi.mock('@/services/product-stock-status.service', () => ({
  listActiveStatuses: vi.fn().mockResolvedValue([]),
  decorateWarehouseStock: vi.fn(async () => []),
}))

const WAREHOUSE_ID = '11111111-1111-4111-8111-111111111111'

describe('product quantity sorting', () => {
  it('accepts sorters.quantity in getProductSchema', () => {
    const parsed = getProductSchema.parse({
      filters: { selectedWarehouse: WAREHOUSE_ID },
      sorters: { quantity: 'desc' },
    })

    expect(parsed.sorters.quantity).toBe('desc')
  })

  it('sorts products by selected warehouse stock count in aggregate pipeline', async () => {
    mockAggregate.mockReturnValue({ exec: vi.fn().mockResolvedValue([{ items: [], count: [] }]) })

    await ProductRepository.list({
      filters: { language: 'en', selectedWarehouse: WAREHOUSE_ID },
      sorters: { quantity: 'desc' },
      pagination: { current: 1, pageSize: 20, full: false },
      hasPurchasePricePermission: false,
    })

    const pipeline = mockAggregate.mock.calls.at(-1)?.[0]
    expect(pipeline).toEqual(expect.arrayContaining([
      {
        $lookup: {
          from: 'stock-lots',
          localField: '_id',
          foreignField: 'productId',
          as: '_qtySort',
          pipeline: [
            { $match: { warehouseId: WAREHOUSE_ID } },
            { $group: { _id: null, count: { $sum: '$remainingCount' } } },
          ],
        },
      },
      { $sort: { _sortQuantity: -1, _id: 1 } },
    ]))
  })

  it('strips quantity sorter when user lacks viewStock on selectedWarehouse', async () => {
    mockAggregate.mockReturnValue({ exec: vi.fn().mockResolvedValue([{ items: [], count: [] }]) })
    vi.mocked(UserAccessRepo.getScopesByUserId).mockResolvedValue({
      warehouses: [],
      cashregisters: [],
      storeIds: [],
      siteIds: [],
      expenseCategoryIds: [],
      cashregisterAccountIds: [],
      deliveryServiceIds: [],
      orderSourceIds: [],
      orderStatusIds: [],
    })

    const user: AuthUser = {
      id: '22222222-2222-4222-8222-222222222222',
      login: 'manager',
      permissions: ['product.page', 'product.read'],
    }

    await ProductService.get({
      payload: {
        filters: { language: 'en', selectedWarehouse: WAREHOUSE_ID },
        sorters: { quantity: 'asc' },
        pagination: { current: 1, pageSize: 20, full: false },
      },
      user,
    })

    const pipeline = mockAggregate.mock.calls.at(-1)?.[0]
    expect(pipeline).not.toEqual(expect.arrayContaining([
      { $sort: { _sortQuantity: 1, _id: 1 } },
    ]))
  })
})
