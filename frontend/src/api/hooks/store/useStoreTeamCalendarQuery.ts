import type { GetStoreTeamCalendarRequest } from '@remnant/shared'

import { useQuery } from '@tanstack/react-query'
import { getStoreTeamCalendar } from '@/api/requests'

export function useStoreTeamCalendarQuery(
  params: GetStoreTeamCalendarRequest,
  settings?: QuerySettings<typeof getStoreTeamCalendar> & { enabled?: boolean },
) {
  const enabled = Boolean(params.storeId) && (settings?.enabled !== false) && (settings?.options?.enabled !== false)

  const query = useQuery({
    queryKey: ['stores', 'team-calendar', params],
    queryFn: async () => getStoreTeamCalendar(params),
    staleTime: 30000,
    ...settings?.options,
    enabled,
  })

  const data = query.data?.data?.data

  return {
    ...query,
    calendar: data ?? null,
    users: data?.users ?? [],
    shifts: data?.shifts ?? [],
  }
}
