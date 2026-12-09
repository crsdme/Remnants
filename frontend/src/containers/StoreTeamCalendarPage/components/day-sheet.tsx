import { Link } from 'react-router-dom'
import { PermissionGate } from '@/components/PermissionGate'
import {
  Badge,
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui'
import { useLocale } from '@/utils/hooks'
import { useStoreTeamCalendarContext } from '../context'

export function TeamDaySheet() {
  const { t } = useLocale()
  const {
    selectedDay,
    dayShifts,
    daySheetOpen,
    closeDaySheet,
    users,
    userNameById,
    canPlan,
    planDayForUser,
    unplanShift,
    isMutating,
  } = useStoreTeamCalendarContext()

  const plannedUserIds = new Set(dayShifts.map(shift => shift.userId))
  const unplannedUsers = users.filter(user => !plannedUserIds.has(user.id))

  return (
    <Sheet
      open={daySheetOpen}
      onOpenChange={(open) => {
        if (!open)
          closeDaySheet()
      }}
    >
      <SheetContent className="sm:max-w-xl w-full overflow-y-auto" side="right">
        <SheetHeader>
          <SheetTitle>{t('page.storeTeamCalendar.day.title', { date: selectedDay ?? '' })}</SheetTitle>
          <SheetDescription>
            {t('page.storeTeamCalendar.day.description')}
          </SheetDescription>
        </SheetHeader>

        <div className="w-full space-y-4 px-4 pb-4">
          {dayShifts.length === 0 && (
            <p className="text-sm text-muted-foreground">{t('page.storeTeamCalendar.day.empty')}</p>
          )}

          {dayShifts.map(shift => (
            <div key={shift.id} className="space-y-3 rounded-md border p-4">
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/profile/${shift.userId}`}
                  className="font-medium hover:underline"
                >
                  {userNameById.get(shift.userId) ?? shift.userId}
                </Link>
                <Badge variant="outline">{t(`page.profile.shift.status.${shift.status}`)}</Badge>
              </div>

              {shift.plannedSchedule && (
                <div className="text-sm text-muted-foreground">
                  {shift.plannedSchedule.start}
                  {' – '}
                  {shift.plannedSchedule.end}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link to={`/profile/${shift.userId}`}>
                    {t('page.storeTeamCalendar.day.openProfile')}
                  </Link>
                </Button>
                {canPlan && shift.status === 'planned' && (
                  <PermissionGate permissions={['workShift.edit']}>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isMutating}
                      loading={isMutating}
                      onClick={() => void unplanShift(shift)}
                    >
                      {t('page.profile.actions.unplan')}
                    </Button>
                  </PermissionGate>
                )}
              </div>
            </div>
          ))}

          {canPlan && selectedDay && unplannedUsers.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">{t('page.storeTeamCalendar.day.planSomeone')}</p>
              {unplannedUsers.map(user => (
                <div key={user.id} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                  <span className="text-sm">{user.name}</span>
                  <PermissionGate permissions={['workShift.edit']}>
                    <Button
                      size="sm"
                      disabled={isMutating}
                      loading={isMutating}
                      onClick={() => void planDayForUser(user.id, selectedDay)}
                    >
                      {t('page.profile.actions.plan')}
                    </Button>
                  </PermissionGate>
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
