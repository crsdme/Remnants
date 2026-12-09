import type { RequestHandler } from 'express'
import {
  createStoreResponseSchema,
  createStoreSchema,
  editStoreResponseSchema,
  editStoreSchema,
  getStoresResponseSchema,
  getStoresSchema,
  getStoreTeamCalendarResponseSchema,
  getStoreTeamCalendarSchema,
  removeStoresResponseSchema,
  removeStoresSchema,
} from '@remnant/shared'
import { Router } from 'express'
import * as StoreController from '@/controllers/store.controller'
import { checkPermissions, validateBodyRequest, validateQueryRequest, validateResponse } from '@/middleware'

const router = Router()

router.get(
  '/get',
  validateQueryRequest(getStoresSchema),
  validateResponse(getStoresResponseSchema),
  StoreController.get as RequestHandler,
)

router.get(
  '/team-calendar',
  validateQueryRequest(getStoreTeamCalendarSchema),
  checkPermissions(['workShift.edit', 'userProfile.read']),
  validateResponse(getStoreTeamCalendarResponseSchema),
  StoreController.getTeamCalendar as RequestHandler,
)

router.post(
  '/create',
  validateBodyRequest(createStoreSchema),
  checkPermissions('store.create'),
  validateResponse(createStoreResponseSchema),
  StoreController.create as RequestHandler,
)

router.post(
  '/edit',
  validateBodyRequest(editStoreSchema),
  checkPermissions('store.edit'),
  validateResponse(editStoreResponseSchema),
  StoreController.edit as RequestHandler,
)

router.post(
  '/remove',
  validateBodyRequest(removeStoresSchema),
  checkPermissions('store.remove'),
  validateResponse(removeStoresResponseSchema),
  StoreController.remove as RequestHandler,
)

export default router
