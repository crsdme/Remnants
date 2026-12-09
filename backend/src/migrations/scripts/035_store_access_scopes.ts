import type { Migration } from '../types'

/**
 * Backfill Store id-scope arrays for package access.
 */
export const migration035StoreAccessScopes: Migration = {
  id: '035',
  name: 'store_access_scopes',
  async up({ db, log }) {
    const stores = db.collection('stores')
    const result = await stores.updateMany(
      {
        $or: [
          { siteIds: { $exists: false } },
          { expenseCategoryIds: { $exists: false } },
          { deliveryServiceIds: { $exists: false } },
          { orderSourceIds: { $exists: false } },
          { orderStatusIds: { $exists: false } },
        ],
      },
      [
        {
          $set: {
            siteIds: { $ifNull: ['$siteIds', []] },
            expenseCategoryIds: { $ifNull: ['$expenseCategoryIds', []] },
            deliveryServiceIds: { $ifNull: ['$deliveryServiceIds', []] },
            orderSourceIds: { $ifNull: ['$orderSourceIds', []] },
            orderStatusIds: { $ifNull: ['$orderStatusIds', []] },
          },
        },
      ],
    )
    log(`  stores access scopes backfill: ${result.modifiedCount}`)
  },
}
