import { format } from 'date-fns'
import { DATE_LOCALE_MAP } from '@/utils/constants'

export function formatDate(
  date: string | number | Date,
  formatString = 'dd.MM.yyyy HH:mm',
  lang = 'en',
): string {
  const locale = DATE_LOCALE_MAP[lang as keyof typeof DATE_LOCALE_MAP] ?? DATE_LOCALE_MAP.en
  return format(new Date(date), formatString, { locale })
}
