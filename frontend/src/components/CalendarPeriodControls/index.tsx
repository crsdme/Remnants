import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo } from 'react'
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui'
import { useLocale } from '@/utils/hooks'

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const

export function CalendarPeriodControls({
  year,
  month,
  onChange,
  onToday,
}: {
  year: number
  month: number
  onChange: (next: { year: number, month: number }) => void
  onToday?: () => void
}) {
  const { t } = useLocale()

  const years = useMemo(() => {
    const current = new Date().getFullYear()
    const from = Math.min(year, current) - 5
    const to = Math.max(year, current) + 2
    return Array.from({ length: to - from + 1 }, (_, i) => from + i)
  }, [year])

  function goPrev() {
    if (month === 1)
      onChange({ year: year - 1, month: 12 })
    else
      onChange({ year, month: month - 1 })
  }

  function goNext() {
    if (month === 12)
      onChange({ year: year + 1, month: 1 })
    else
      onChange({ year, month: month + 1 })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {onToday && (
        <Button variant="outline" size="sm" onClick={onToday}>
          {t('page.profile.calendar.today')}
        </Button>
      )}
      <Button variant="outline" size="icon" onClick={goPrev} aria-label="Previous month">
        <ChevronLeft className="size-4" />
      </Button>
      <Button variant="outline" size="icon" onClick={goNext} aria-label="Next month">
        <ChevronRight className="size-4" />
      </Button>
      <Select
        value={String(month)}
        onValueChange={value => onChange({ year, month: Number(value) })}
      >
        <SelectTrigger className="w-[9.5rem]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MONTHS.map(item => (
            <SelectItem key={item} value={String(item)}>
              {t(`page.profile.calendar.month.${item}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={String(year)}
        onValueChange={value => onChange({ year: Number(value), month })}
      >
        <SelectTrigger className="w-[6.5rem]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {years.map(item => (
            <SelectItem key={item} value={String(item)}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
