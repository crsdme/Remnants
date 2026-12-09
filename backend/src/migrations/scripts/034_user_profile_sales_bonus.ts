import type { Migration } from '../types'

/**
 * Backfill salesBonus on user-profiles.
 */
export const migration034UserProfileSalesBonus: Migration = {
  id: '034',
  name: 'user_profile_sales_bonus',
  async up({ db, log }) {
    const profiles = db.collection('user-profiles')
    const result = await profiles.updateMany(
      { salesBonus: { $exists: false } },
      {
        $set: {
          salesBonus: {
            enabled: false,
            type: 'percent',
            amountMinor: 0,
            percent: 0,
            cashregisterIds: [],
            accountIds: [],
          },
        },
      },
    )
    log(`  user-profiles salesBonus backfill: ${result.modifiedCount}`)
  },
}
