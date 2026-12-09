import type { HTMLAttributes } from 'react'
import type { DateRange } from 'react-day-picker'

import { endOfDay, format, startOfDay } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button, Calendar, Popover, PopoverContent, PopoverTrigger } from '@/components/ui'
import { DATE_LOCALE_MAP } from '@/utils/constants'
import { cn } from '@/utils/lib/utils'

type DateRangePickerProps = Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onSelect'> & {
  onSelect?: (date: DateRange | undefined) => void
  value?: DateRange | undefined
  disabled?: boolean
}

export function DateRangePicker({ className, onSelect, value, disabled }: DateRangePickerProps) {
  const { t, i18n } = useTranslation()
  const [date, setDate] = useState<DateRange | undefined>(
    value || {
      from: undefined,
      to: undefined,
    },
  )

  const handleSelect = (selectedDate: DateRange | undefined) => {
    setDate(selectedDate)
    if (selectedDate?.from && selectedDate?.to) {
      onSelect?.({
        from: startOfDay(selectedDate?.from),
        to: endOfDay(selectedDate?.to),
      })
    }
  }

  const currentLocale = DATE_LOCALE_MAP[i18n.resolvedLanguage as keyof typeof DATE_LOCALE_MAP]
    ?? DATE_LOCALE_MAP.en

  const formatDate = (date: Date) => {
    return format(date, 'LLL dd, y', { locale: currentLocale })
  }

  return (
    <div className={cn('grid gap-2', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="outline"
            className={cn(
              'w-[240px] justify-start text-left font-normal',
              !date && 'text-muted-foreground',
              'w-full',
              disabled && 'opacity-50 cursor-not-allowed',
            )}
          >
            <CalendarIcon />
            {date?.from
              ? (
                  date.to
                    ? (
                        <>
                          {formatDate(date.from)}
                          -
                          {formatDate(date.to)}
                        </>
                      )
                    : (
                        formatDate(date.from)
                      )
                )
              : (
                  <span>{t('component.datePicker.pickDate')}</span>
                )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={handleSelect}
            numberOfMonths={2}
            locale={currentLocale}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
