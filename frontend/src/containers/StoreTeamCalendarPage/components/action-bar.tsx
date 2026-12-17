import { AsyncSelectNew } from '@/components/AsyncSelectNew'
import { useLocale } from '@/utils/hooks'
import { useStoreTeamCalendarContext } from '../context'

export function ActionBar() {
  const { t, language } = useLocale()
  const { storeId, setStoreId, loadStoreOptions, isLoading } = useStoreTeamCalendarContext()

  return (
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{t('page.storeTeamCalendar.title')}</h2>
        <p className="text-muted-foreground">{t('page.storeTeamCalendar.description')}</p>
      </div>
      <div className="w-full max-w-sm">
        <AsyncSelectNew
          value={storeId || undefined}
          onChange={(value) => {
            const next = Array.isArray(value) ? (value[0] ?? '') : value
            setStoreId(next)
          }}
          loadOptions={loadStoreOptions}
          renderOption={e => e.names[language]}
          getDisplayValue={e => e.names[language]}
          getOptionValue={e => e.id}
          disabled={isLoading}
          clearable
          isForm={false}
          placeholder={t('page.storeTeamCalendar.storePlaceholder')}
        />
      </div>
    </div>
  )
}
