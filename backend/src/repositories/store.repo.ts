import type { AggregateResult, StoreDTO } from '@remnant/shared'
import type { PipelineStage } from 'mongoose'
import type {
  CreateStoreRepoPayload,
  EditStoreRepoPayload,
  GetStoresRepoPayload,
  GetStoresRepoResult,
} from '@/types/'
import { StoreModel } from '@/models'
import { applyScopeIdsToQuery, buildQuery, buildSortQuery, unwrapAggregate } from '@/utils'

export async function list(
  payload: GetStoresRepoPayload,
  options: { scopeIds?: string[] | null } = {},
): Promise<GetStoresRepoResult> {
  const {
    current,
    pageSize,
    full,
  } = payload.pagination

  const {
    ids,
    names,
    priority,
    active,
    createdAt,
    updatedAt,
    language,
  } = payload.filters

  const query = buildQuery({
    filters: { _id: ids, names, priority, active, createdAt, updatedAt },
    rules: {
      _id: { type: 'array' },
      names: { type: 'string', langAware: true },
      priority: { type: 'exact' },
      active: { type: 'array' },
      createdAt: { type: 'dateRange' },
      updatedAt: { type: 'dateRange' },
    },
    language,
  })

  applyScopeIdsToQuery(query, options.scopeIds)

  const sorters = buildSortQuery(payload.sorters, { priority: 1 })

  const pipeline: PipelineStage[] = [
    {
      $match: query,
    },
    {
      $sort: sorters,
    },
    {
      $project: {
        _id: 0,
        id: '$_id',
        names: 1,
        active: 1,
        priority: 1,
        warehouseIds: { $ifNull: ['$warehouseIds', []] },
        cashregisterIds: { $ifNull: ['$cashregisterIds', []] },
        siteIds: { $ifNull: ['$siteIds', []] },
        expenseCategoryIds: { $ifNull: ['$expenseCategoryIds', []] },
        deliveryServiceIds: { $ifNull: ['$deliveryServiceIds', []] },
        orderSourceIds: { $ifNull: ['$orderSourceIds', []] },
        orderStatusIds: { $ifNull: ['$orderStatusIds', []] },
        createdAt: 1,
        updatedAt: 1,
      },
    },
    {
      $facet: {
        items: full
          ? []
          : [{ $skip: (current - 1) * pageSize }, { $limit: pageSize }],
        count: [
          { $count: 'count' },
        ],
      },
    },
  ]

  const raw = await StoreModel.aggregate<AggregateResult<StoreDTO>>(pipeline).exec()
  const { items, total } = unwrapAggregate(raw)

  return { items, total, page: current, pageSize }
}

export async function createOne(payload: CreateStoreRepoPayload) {
  return StoreModel.create(payload)
}

export async function updateById(id: string, payload: EditStoreRepoPayload) {
  return StoreModel.findOneAndUpdate(
    { _id: id },
    { $set: payload as unknown as Record<string, unknown> },
    { new: true, runValidators: true },
  ).exec()
}

export async function findById(id: string) {
  return StoreModel.findById(id).exec()
}

export async function findByIds(ids: string[]) {
  if (ids.length === 0)
    return []

  return StoreModel.find({
    _id: { $in: ids },
    removed: { $ne: true },
  }).lean().exec()
}

export async function getResourceIds(storeId: string): Promise<{
  warehouseIds: string[]
  cashregisterIds: string[]
} | null> {
  const store = await StoreModel.findOne({
    _id: storeId,
    removed: { $ne: true },
  }).lean().exec()

  if (!store)
    return null

  return {
    warehouseIds: Array.isArray(store.warehouseIds)
      ? store.warehouseIds.map(id => String(id))
      : [],
    cashregisterIds: Array.isArray(store.cashregisterIds)
      ? store.cashregisterIds.map(id => String(id))
      : [],
  }
}

export async function removeById(id: string) {
  return StoreModel.findOneAndUpdate(
    { _id: id },
    { $set: { removed: true } },
    { new: true, runValidators: true },
  ).exec()
}
