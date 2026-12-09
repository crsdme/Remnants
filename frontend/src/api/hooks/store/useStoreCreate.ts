import type { CreateStoreRequest } from '@remnant/shared'

import { useMutation } from '@tanstack/react-query'
import { createStore } from '@/api/requests'

export function useStoreCreate(settings?: MutationSettings<CreateStoreRequest>) {
  return useMutation({
    mutationFn: createStore,
    ...settings?.options,
  })
}
