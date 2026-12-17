import type { Migration } from '../types'

/**
 * Create stores collection indexes and ensure user-accesses.storeIds exists.
 */
export const migration033Stores: Migration = {
  id: '033',
  name: 'stores',
  async up({ db, log }) {
    const stores = db.collection('stores')
    await stores.createIndexes([
      { key: { removed: 1, active: 1 }, name: 'removed_active' },
      { key: { priority: 1 }, name: 'priority' },
      { key: { warehouseIds: 1 }, name: 'warehouseIds' },
      { key: { cashregisterIds: 1 }, name: 'cashregisterIds' },
    ])
    log('  stores indexes ensured')

    const accesses = db.collection('user-accesses')
    const result = await accesses.updateMany(
      { storeIds: { $exists: false } },
      { $set: { storeIds: [] } },
    )
    log(`  user-accesses storeIds backfill: ${result.modifiedCount}`)
  },
}
