import type { GetStoresRequest } from '@remnant/shared'

import { useQuery } from '@tanstack/react-query'
import { getStores } from '@/api/requests'

const EMPTY_ITEMS: never[] = []

export function useStoreQuery(params: GetStoresRequest, settings?: QuerySettings<typeof getStores>) {
  const query = useQuery({
    queryKey: ['stores', 'get', params],
    queryFn: async () => getStores(params),
    staleTime: 60000,
    ...settings?.options,
  })

  const listData = query.data?.data?.data
  const stores = listData?.items ?? EMPTY_ITEMS
  const storesCount = listData?.pagination?.total ?? 0

  return {
    ...query,
    stores,
    storesCount,
    pagination: listData?.pagination,
  }
}
