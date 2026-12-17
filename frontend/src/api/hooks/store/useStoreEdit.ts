import type { EditStoreRequest } from '@remnant/shared'

import { useMutation } from '@tanstack/react-query'
import { editStore } from '@/api/requests'

export function useStoreEdit(settings?: MutationSettings<EditStoreRequest>) {
  return useMutation({
    mutationFn: editStore,
    ...settings?.options,
  })
}
