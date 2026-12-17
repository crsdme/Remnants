import type { WorkShiftDTO } from '@remnant/shared'
import type { ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useStoreOptions, useStoreTeamCalendarQuery, useWorkShiftPlan, useWorkShiftUnplan } from '@/api/hooks'
import { useLocale, usePermission } from '@/utils/hooks'

interface StoreTeamCalendarContextValue {
  storeId: string
  setStoreId: (id: string) => void
  year: number
  month: number
  setPeriod: (next: { year: number, month: number }) => void
  users: Array<{ id: string, name: string }>
  shifts: WorkShiftDTO[]
  shiftsByDate: Map<string, WorkShiftDTO[]>
  userNameById: Map<string, string>
  isLoading: boolean
  isFetching: boolean
  canPlan: boolean
  selectedDay: string | null
  dayShifts: WorkShiftDTO[]
  daySheetOpen: boolean
  openDaySheet: (workDate: string) => void
  closeDaySheet: () => void
  planDayForUser: (userId: string, workDate: string) => Promise<void>
  unplanShift: (shift: WorkShiftDTO) => Promise<void>
  isMutating: boolean
  loadStoreOptions: ReturnType<typeof useStoreOptions>
}

const StoreTeamCalendarContext = createContext<StoreTeamCalendarContextValue | null>(null)

export function StoreTeamCalendarProvider({ children }: { children: ReactNode }) {
  const { t } = useLocale()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const canPlan = usePermission(['workShift.edit', 'other.admin'])

  const now = new Date()
  const storeId = searchParams.get('storeId') ?? ''
  const year = Number(searchParams.get('year') || now.getFullYear())
  const month = Number(searchParams.get('month') || (now.getMonth() + 1))

  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [daySheetOpen, setDaySheetOpen] = useState(false)

  const setStoreId = useCallback((id: string) => {
    const next = new URLSearchParams(searchParams)
    if (id)
      next.set('storeId', id)
    else
      next.delete('storeId')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  const setPeriod = useCallback((nextPeriod: { year: number, month: number }) => {
    const next = new URLSearchParams(searchParams)
    next.set('year', String(nextPeriod.year))
    next.set('month', String(nextPeriod.month))
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  const { users, shifts, isLoading, isFetching } = useStoreTeamCalendarQuery(
    { storeId, year, month },
    { enabled: Boolean(storeId) },
  )

  const loadStoreOptions = useStoreOptions()
  const planMutation = useWorkShiftPlan()
  const unplanMutation = useWorkShiftUnplan()

  const shiftsByDate = useMemo(() => {
    const map = new Map<string, WorkShiftDTO[]>()
    for (const shift of shifts) {
      const list = map.get(shift.workDate) ?? []
      list.push(shift)
      map.set(shift.workDate, list)
    }
    return map
  }, [shifts])

  const userNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const user of users)
      map.set(user.id, user.name)
    return map
  }, [users])

  const dayShifts = useMemo(
    () => (selectedDay ? (shiftsByDate.get(selectedDay) ?? []) : []),
    [selectedDay, shiftsByDate],
  )

  const openDaySheet = useCallback((workDate: string) => {
    setSelectedDay(workDate)
    setDaySheetOpen(true)
  }, [])

  const closeDaySheet = useCallback(() => {
    setDaySheetOpen(false)
    setSelectedDay(null)
  }, [])

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['stores', 'team-calendar'] })
  }, [queryClient])

  const planDayForUser = useCallback(async (userId: string, workDate: string) => {
    try {
      await planMutation.mutateAsync({ userId, workDate })
      await invalidate()
      toast.success(t('page.storeTeamCalendar.toast.planned'))
    }
    catch {
      toast.error(t('page.storeTeamCalendar.toast.planFailed'))
    }
  }, [invalidate, planMutation, t])

  const unplanShift = useCallback(async (shift: WorkShiftDTO) => {
    try {
      await unplanMutation.mutateAsync({ id: shift.id, userId: shift.userId, workDate: shift.workDate })
      await invalidate()
      toast.success(t('page.storeTeamCalendar.toast.unplanned'))
    }
    catch {
      toast.error(t('page.storeTeamCalendar.toast.unplanFailed'))
    }
  }, [invalidate, t, unplanMutation])

  const value: StoreTeamCalendarContextValue = useMemo(() => ({
    storeId,
    setStoreId,
    year,
    month,
    setPeriod,
    users,
    shifts,
    shiftsByDate,
    userNameById,
    isLoading,
    isFetching,
    canPlan,
    selectedDay,
    dayShifts,
    daySheetOpen,
    openDaySheet,
    closeDaySheet,
    planDayForUser,
    unplanShift,
    isMutating: planMutation.isPending || unplanMutation.isPending,
    loadStoreOptions,
  }), [
    storeId,
    setStoreId,
    year,
    month,
    setPeriod,
    users,
    shifts,
    shiftsByDate,
    userNameById,
    isLoading,
    isFetching,
    canPlan,
    selectedDay,
    dayShifts,
    daySheetOpen,
    openDaySheet,
    closeDaySheet,
    planDayForUser,
    unplanShift,
    planMutation.isPending,
    unplanMutation.isPending,
    loadStoreOptions,
  ])

  return (
    <StoreTeamCalendarContext.Provider value={value}>
      {children}
    </StoreTeamCalendarContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStoreTeamCalendarContext(): StoreTeamCalendarContextValue {
  const context = useContext(StoreTeamCalendarContext)
  if (!context)
    throw new Error('useStoreTeamCalendarContext - StoreTeamCalendarContext')
  return context
}
