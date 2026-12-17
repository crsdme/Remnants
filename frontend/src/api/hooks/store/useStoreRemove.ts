import type { RemoveStoresRequest } from '@remnant/shared'

import { useMutation } from '@tanstack/react-query'
import { removeStore } from '@/api/requests'

export function useStoreRemove(settings?: MutationSettings<RemoveStoresRequest>) {
  return useMutation({
    mutationFn: removeStore,
    ...settings?.options,
  })
}
