import type { StoreDTO } from '@remnant/shared'
import type { StoreDB } from '@/types/'

export function mapStoreToDTO(store: StoreDB): StoreDTO {
  return {
    id: store._id,
    names: store.names,
    priority: store.priority,
    active: store.active,
    warehouseIds: store.warehouseIds ?? [],
    cashregisterIds: store.cashregisterIds ?? [],
    siteIds: store.siteIds ?? [],
    expenseCategoryIds: store.expenseCategoryIds ?? [],
    deliveryServiceIds: store.deliveryServiceIds ?? [],
    orderSourceIds: store.orderSourceIds ?? [],
    orderStatusIds: store.orderStatusIds ?? [],
    createdAt: store.createdAt,
    updatedAt: store.updatedAt,
  }
}
