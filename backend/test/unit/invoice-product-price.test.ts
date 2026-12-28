import { describe, expect, it } from 'vitest'
import { getHardcodeData, getInvoiceProductPrice } from '@/utils/mongodb/hardcode'

describe('getInvoiceProductPrice', () => {
  const { colorCategories, segments } = getHardcodeData()
  const india = [segments.INDIA]

  it('adds +100 for natural blonde the same as blonde and platin', () => {
    expect(getInvoiceProductPrice(22, [], india, [colorCategories.NATURAL_COLOR])).toBe(800)
    expect(getInvoiceProductPrice(22, [], india, [colorCategories.BLONDE])).toBe(900)
    expect(getInvoiceProductPrice(22, [], india, [colorCategories.PLATIN])).toBe(900)
    expect(getInvoiceProductPrice(22, [], india, [colorCategories.NATURAL_BLONDE])).toBe(900)
  })
})
