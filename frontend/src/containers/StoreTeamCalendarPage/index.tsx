import { Helmet } from 'react-helmet'
import { useLocale } from '@/utils/hooks'
import { ActionBar } from './components/action-bar'
import { TeamDaySheet } from './components/day-sheet'
import { TeamMonthCalendar } from './components/month-calendar'
import { StoreTeamCalendarProvider } from './context'

export function StoreTeamCalendarPage() {
  const { t } = useLocale()

  return (
    <StoreTeamCalendarProvider>
      <Helmet>
        <title>{t('title.page.storeTeamCalendar')}</title>
        <meta name="description" content={t('description.page.storeTeamCalendar')} />
      </Helmet>

      <div className="flex flex-1 flex-col gap-4">
        <ActionBar />
        <TeamMonthCalendar />
      </div>

      <TeamDaySheet />
    </StoreTeamCalendarProvider>
  )
}
