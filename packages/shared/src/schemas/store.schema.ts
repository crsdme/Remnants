import { z } from 'zod'
import { booleanArraySchema, dateRangeSchema, idSchema, languageStringSchema, numberFromStringSchema, paginationSchema, responseItemSchema, responseListSchema, responseSchema, sorterParamsSchema } from './common'
import { workShiftSchema } from './work-shift.schema'

export const storeSchema = z.object({
  id: idSchema,
  names: languageStringSchema,
  priority: numberFromStringSchema,
  active: z.boolean(),
  warehouseIds: z.array(idSchema),
  cashregisterIds: z.array(idSchema),
  siteIds: z.array(idSchema).default([]),
  expenseCategoryIds: z.array(idSchema).default([]),
  deliveryServiceIds: z.array(idSchema).default([]),
  orderSourceIds: z.array(idSchema).default([]),
  orderStatusIds: z.array(idSchema).default([]),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type StoreDTO = z.output<typeof storeSchema>

export const getStoresSchema = z.object({
  filters: z.object({
    ids: z.array(idSchema).optional(),
    names: z.string().trim().optional(),
    priority: numberFromStringSchema.optional(),
    active: booleanArraySchema.optional(),
    language: z.string().optional().default('en'),
    createdAt: dateRangeSchema.optional(),
    updatedAt: dateRangeSchema.optional(),
  }).optional().default({}),
  sorters: z.object({
    names: sorterParamsSchema.optional(),
    priority: sorterParamsSchema.optional(),
    active: sorterParamsSchema.optional(),
    updatedAt: sorterParamsSchema.optional(),
    createdAt: sorterParamsSchema.optional(),
  }).optional().default({}),
  pagination: paginationSchema.optional().default({}),
})

export type GetStoresRequest = z.input<typeof getStoresSchema>

export const createStoreSchema = z.object({
  names: languageStringSchema,
  priority: z.number().optional().default(0),
  active: z.boolean().optional().default(true),
  warehouseIds: z.array(idSchema).optional().default([]),
  cashregisterIds: z.array(idSchema).optional().default([]),
  siteIds: z.array(idSchema).optional().default([]),
  expenseCategoryIds: z.array(idSchema).optional().default([]),
  deliveryServiceIds: z.array(idSchema).optional().default([]),
  orderSourceIds: z.array(idSchema).optional().default([]),
  orderStatusIds: z.array(idSchema).optional().default([]),
})

export type CreateStoreRequest = z.input<typeof createStoreSchema>

export const editStoreSchema = z.object({
  id: idSchema,
  names: languageStringSchema,
  priority: numberFromStringSchema.optional().default(0),
  active: z.boolean().optional().default(true),
  warehouseIds: z.array(idSchema).optional().default([]),
  cashregisterIds: z.array(idSchema).optional().default([]),
  siteIds: z.array(idSchema).optional().default([]),
  expenseCategoryIds: z.array(idSchema).optional().default([]),
  deliveryServiceIds: z.array(idSchema).optional().default([]),
  orderSourceIds: z.array(idSchema).optional().default([]),
  orderStatusIds: z.array(idSchema).optional().default([]),
})

export type EditStoreRequest = z.input<typeof editStoreSchema>

export const removeStoresSchema = z.object({
  ids: z.array(idSchema).min(1),
})

export type RemoveStoresRequest = z.input<typeof removeStoresSchema>

export const getStoresResponseSchema = responseListSchema(storeSchema)
export type GetStoresResponse = z.output<typeof getStoresResponseSchema>

export const createStoreResponseSchema = responseItemSchema(storeSchema)
export type CreateStoreResponse = z.output<typeof createStoreResponseSchema>

export const editStoreResponseSchema = responseItemSchema(storeSchema)
export type EditStoreResponse = z.output<typeof editStoreResponseSchema>

export const removeStoresResponseSchema = responseSchema
export type RemoveStoresResponse = z.output<typeof removeStoresResponseSchema>

export const storeTeamMemberSchema = z.object({
  id: idSchema,
  name: z.string(),
})
export type StoreTeamMemberDTO = z.output<typeof storeTeamMemberSchema>

export const storeTeamCalendarSchema = z.object({
  storeId: idSchema,
  year: z.number().int(),
  month: z.number().int().min(1).max(12),
  users: z.array(storeTeamMemberSchema),
  shifts: z.array(workShiftSchema),
})
export type StoreTeamCalendarDTO = z.output<typeof storeTeamCalendarSchema>

export const getStoreTeamCalendarSchema = z.object({
  storeId: idSchema,
  year: numberFromStringSchema,
  month: numberFromStringSchema,
})
export type GetStoreTeamCalendarRequest = z.input<typeof getStoreTeamCalendarSchema>

export const getStoreTeamCalendarResponseSchema = responseItemSchema(storeTeamCalendarSchema)
export type GetStoreTeamCalendarResponse = z.output<typeof getStoreTeamCalendarResponseSchema>
