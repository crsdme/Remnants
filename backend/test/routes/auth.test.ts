import { createUserResponseSchema, createUserRoleResponseSchema } from '@remnant/shared'
import request from 'supertest'
import { parseResponse } from 'test/helpers/parse-response'
import { afterEach, describe, expect, it } from 'vitest'
import app from '@/index'
import * as UserRoleFactory from '../factories/user-role.factory'
import * as UserFactory from '../factories/user.factory'

describe('auth API', () => {
  afterEach(async () => {
    await UserFactory.removeAll()
    await UserRoleFactory.removeAll()
  })

  async function createRole() {
    const roleRaw = await UserRoleFactory.create({
      names: { en: 'Manager', ru: 'Менеджер' },
      permissions: ['order.view'],
      priority: 1,
      active: true,
    })
    return parseResponse(createUserRoleResponseSchema, roleRaw).data
  }

  it('allows active user to log in', async () => {
    const role = await createRole()
    await UserFactory.create({
      name: 'Active User',
      login: 'active-user',
      password: 'Password123!',
      roleId: role.id,
      active: true,
    })

    const res = await request(app)
      .post('/api/auth/login')
      .send({ login: 'active-user', password: 'Password123!' })

    expect(res.status).toBe(200)
    expect(res.body.user.login).toBe('active-user')
  })

  it('rejects login for removed user', async () => {
    const role = await createRole()
    const createdRaw = await UserFactory.create({
      name: 'Removed User',
      login: 'removed-user',
      password: 'Password123!',
      roleId: role.id,
      active: true,
    })
    const created = parseResponse(createUserResponseSchema, createdRaw).data

    await UserFactory.remove({ ids: [created.id] })

    const res = await request(app)
      .post('/api/auth/login')
      .send({ login: 'removed-user', password: 'Password123!' })

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS')
  })

  it('rejects login for inactive user', async () => {
    const role = await createRole()
    await UserFactory.create({
      name: 'Inactive User',
      login: 'inactive-user',
      password: 'Password123!',
      roleId: role.id,
      active: false,
    })

    const res = await request(app)
      .post('/api/auth/login')
      .send({ login: 'inactive-user', password: 'Password123!' })

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS')
  })

  it('allows login for recreated user with same login as removed user', async () => {
    const role = await createRole()
    const firstRaw = await UserFactory.create({
      name: 'Old User',
      login: 'reused-login',
      password: 'OldPassword123!',
      roleId: role.id,
      active: true,
    })
    const first = parseResponse(createUserResponseSchema, firstRaw).data
    await UserFactory.remove({ ids: [first.id] })

    const secondRaw = await UserFactory.create({
      name: 'New User',
      login: 'reused-login',
      password: 'NewPassword123!',
      roleId: role.id,
      active: true,
    })
    const second = parseResponse(createUserResponseSchema, secondRaw).data

    const res = await request(app)
      .post('/api/auth/login')
      .send({ login: 'reused-login', password: 'NewPassword123!' })

    expect(res.status).toBe(200)
    expect(res.body.user.id).toBe(second.id)
  })
})
