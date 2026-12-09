import type { GetStoresRequest, StoreDTO } from '@remnant/shared'
import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { getStores } from '@/api/requests'

export function useStoreOptions({ defaultFilters }: { defaultFilters?: GetStoresRequest['filters'] } = {}) {
  const queryClient = useQueryClient()

  return useCallback(
    async ({ query = '', selectedValue }: { query?: string, selectedValue?: string[] } = {}): Promise<StoreDTO[]> => {
      const params: GetStoresRequest = {
        pagination: { full: true },
        filters: {
          ...(selectedValue ? { ids: selectedValue } : { names: query }),
          ...defaultFilters,
        },
      }

      const { data } = await queryClient.fetchQuery({
        queryKey: ['stores', 'get', params],
        queryFn: async () => getStores(params),
        staleTime: 60000,
      })

      return data?.data?.items ?? []
    },
    [queryClient, defaultFilters],
  )
}
