import type {
  CashregisterAccessEntryDTO,
  WarehouseAccessEntryDTO,
} from '@remnant/shared'

export interface UserAccessDB {
  _id: string
  userId: string
  warehouses: WarehouseAccessEntryDTO[]
  cashregisters: CashregisterAccessEntryDTO[]
  storeIds: string[]
  siteIds: string[]
  expenseCategoryIds: string[]
  cashregisterAccountIds: string[]
  deliveryServiceIds: string[]
  orderSourceIds: string[]
  orderStatusIds: string[]
  createdAt: Date
  updatedAt: Date
}
