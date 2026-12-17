import { idSchema, languageStringSchema } from '@remnant/shared'
import { z } from 'zod'

export const storeDBSchema = z.object({
  _id: idSchema,
  names: languageStringSchema,
  priority: z.number(),
  active: z.boolean(),
  warehouseIds: z.array(idSchema).default([]),
  cashregisterIds: z.array(idSchema).default([]),
  siteIds: z.array(idSchema).default([]),
  expenseCategoryIds: z.array(idSchema).default([]),
  deliveryServiceIds: z.array(idSchema).default([]),
  orderSourceIds: z.array(idSchema).default([]),
  orderStatusIds: z.array(idSchema).default([]),
  removed: z.boolean().default(false),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})
