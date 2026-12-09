import { Clock } from 'lucide-react'
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui'
import { useLocale } from '@/utils/hooks'

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

function splitTime(value?: string) {
  const [hour = '', minute = ''] = (value ?? '').slice(0, 5).split(':')
  return {
    hour: HOURS.includes(hour) ? hour : '',
    minute: MINUTES.includes(minute) ? minute : '',
  }
}

export function TimePicker({
  value,
  onChange,
  disabled,
}: {
  value?: string
  onChange: (time: string) => void
  disabled?: boolean
}) {
  const { t } = useLocale()
  const { hour, minute } = splitTime(value)
  const display = hour && minute ? `${hour}:${minute}` : null

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          data-empty={!display}
          className="data-[empty=true]:text-muted-foreground w-full justify-start text-left font-normal"
          disabled={disabled}
        >
          <Clock className="mr-2 h-4 w-4" />
          {display ?? <span>{t('component.timePicker.pickTime')}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <div className="flex items-center gap-1">
          <Select
            value={hour || undefined}
            onValueChange={nextHour => onChange(`${nextHour}:${minute || '00'}`)}
          >
            <SelectTrigger className="w-[4.5rem]">
              <SelectValue placeholder={t('component.timePicker.hour')} />
            </SelectTrigger>
            <SelectContent>
              {HOURS.map(item => (
                <SelectItem key={item} value={item}>{item}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-muted-foreground px-0.5">:</span>
          <Select
            value={minute || undefined}
            onValueChange={nextMinute => onChange(`${hour || '00'}:${nextMinute}`)}
          >
            <SelectTrigger className="w-[4.5rem]">
              <SelectValue placeholder={t('component.timePicker.minute')} />
            </SelectTrigger>
            <SelectContent>
              {MINUTES.map(item => (
                <SelectItem key={item} value={item}>{item}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </PopoverContent>
    </Popover>
  )
}
