import type { NextFunction, Response } from 'express'

import type {
  CreateStorePayload,
  EditStorePayload,
  GetStoresPayload,
  GetStoreTeamCalendarPayload,
  RemoveStoresPayload,
  ValidatedAuthedRequest,
  ValidatedRequest,
} from '@/types/'

import * as StoreService from '@/services/store.service'

export async function get(
  req: ValidatedAuthedRequest<GetStoresPayload, never>,
  res: Response,
  next: NextFunction,
) {
  try {
    const serviceResponse = await StoreService.get({
      payload: req.validated.query,
      user: req.user,
    })

    res.status(200).json(serviceResponse)
  }
  catch (err) {
    next(err)
  }
}

export async function create(
  req: ValidatedRequest<never, CreateStorePayload>,
  res: Response,
  next: NextFunction,
) {
  try {
    const serviceResponse = await StoreService.create({ payload: req.validated.body, user: req.user })

    res.status(201).json(serviceResponse)
  }
  catch (err) {
    next(err)
  }
}

export async function edit(
  req: ValidatedRequest<never, EditStorePayload>,
  res: Response,
  next: NextFunction,
) {
  try {
    const serviceResponse = await StoreService.edit({ payload: req.validated.body, user: req.user })

    res.status(200).json(serviceResponse)
  }
  catch (err) {
    next(err)
  }
}

export async function remove(
  req: ValidatedRequest<never, RemoveStoresPayload>,
  res: Response,
  next: NextFunction,
) {
  try {
    const serviceResponse = await StoreService.remove({ payload: req.validated.body, user: req.user })

    res.status(200).json(serviceResponse)
  }
  catch (err) {
    next(err)
  }
}

export async function getTeamCalendar(
  req: ValidatedAuthedRequest<GetStoreTeamCalendarPayload, never>,
  res: Response,
  next: NextFunction,
) {
  try {
    const serviceResponse = await StoreService.getTeamCalendar({
      payload: req.validated.query,
      user: req.user,
    })

    res.status(200).json(serviceResponse)
  }
  catch (err) {
    next(err)
  }
}
