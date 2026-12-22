const request = require('supertest')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const app = require('../src/app')
const prisma = require('../src/config/prisma')
const config = require('../src/config/env')

async function clearDatabase() {
  await prisma.timelineEntry.deleteMany({})
  await prisma.incident.deleteMany({})
  await prisma.service.deleteMany({})
  await prisma.user.deleteMany({})
}

async function createUserWithRole(name, email, password, role) {
  const passwordHash = await bcrypt.hash(password, 10)
  return prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
    },
  })
}

async function loginAndGetToken(email, password) {
  const res = await request(app).post('/api/auth/login').send({ email, password })
  expect(res.status).toBe(200)
  return res.body.data.token
}

describe('IncidentDesk API (IncidentDesk_test)', () => {
  let adminToken
  let engineerToken
  let viewerToken
  let adminUser
  let engineerUser
  let viewerUser

  beforeAll(async () => {
    await prisma.$connect()
  })

  beforeEach(async () => {
    await clearDatabase()
    adminUser = await createUserWithRole('Admin User', 'admin@test.com', 'secret123', 'admin')
    engineerUser = await createUserWithRole('Eng User', 'eng@test.com', 'secret123', 'engineer')
    viewerUser = await createUserWithRole('Viewer User', 'viewer@test.com', 'secret123', 'viewer')

    adminToken = await loginAndGetToken('admin@test.com', 'secret123')
    engineerToken = await loginAndGetToken('eng@test.com', 'secret123')
    viewerToken = await loginAndGetToken('viewer@test.com', 'secret123')
  })

  afterAll(async () => {
    await clearDatabase()
    await prisma.$disconnect()
  })

  describe('Health, CORS, and error handling', () => {
    test('GET /api/health returns success envelope', async () => {
      const res = await request(app)
        .get('/api/health')
        .set('Origin', 'http://localhost:5173')
      expect(res.status).toBe(200)
      expect(res.body).toEqual({
        success: true,
        data: { status: 'ok', service: 'IncidentDesk API' },
      })
      expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173')
    })

    test('disallowed CORS origin does not receive Access-Control-Allow-Origin', async () => {
      const res = await request(app)
        .get('/api/health')
        .set('Origin', 'https://evil.example.com')
      expect(res.status).toBe(200)
      expect(res.headers['access-control-allow-origin']).toBeUndefined()
    })

    test('unknown route returns 404 standard error shape', async () => {
      const res = await request(app).get('/api/unknown')
      expect(res.status).toBe(404)
      expect(res.body).toMatchObject({ success: false, message: 'Route not found' })
    })
  })

  describe('Auth and Roles', () => {
    test('register ignores supplied role, lowercases email, and never returns passwordHash', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'New Person',
        email: 'NewPerson@Test.COM',
        password: 'password123',
        role: 'admin',
      })

      expect(res.status).toBe(201)
      expect(res.body.success).toBe(true)
      expect(res.body.data.user.email).toBe('newperson@test.com')
      expect(res.body.data.user.role).toBe('viewer')
      expect(res.body.data.user.passwordHash).toBeUndefined()
      expect(res.body.data.token).toBeTruthy()
    })

    test('duplicate email registration returns 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Duplicate',
        email: 'viewer@test.com',
        password: 'password123',
      })
      expect(res.status).toBe(409)
      expect(res.body.success).toBe(false)
    })

    test('GET /api/auth/me rejects missing or malformed JWT sub with 401', async () => {
      const noToken = await request(app).get('/api/auth/me')
      expect(noToken.status).toBe(401)

      const badSubToken = jwt.sign({ sub: 'not-an-object-id', role: 'admin' }, config.jwtSecret)
      const badSub = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${badSubToken}`)
      expect(badSub.status).toBe(401)
    })

    test('GET /api/auth/me reflects updated role from DB immediately', async () => {
      await prisma.user.update({
        where: { id: viewerUser.id },
        data: { role: 'engineer' },
      })

      const me = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${viewerToken}`)
      expect(me.status).toBe(200)
      expect(me.body.data.user.role).toBe('engineer')
      expect(me.body.data.user.passwordHash).toBeUndefined()
    })

    test('role restrictions on users and services endpoints', async () => {
      expect(
        (await request(app).get('/api/users').set('Authorization', `Bearer ${viewerToken}`)).status
      ).toBe(403)
      expect(
        (await request(app).get('/api/users').set('Authorization', `Bearer ${engineerToken}`)).status
      ).toBe(403)
      expect(
        (await request(app).get('/api/users').set('Authorization', `Bearer ${adminToken}`)).status
      ).toBe(200)

      expect(
        (
          await request(app)
            .get('/api/users/assignees')
            .set('Authorization', `Bearer ${viewerToken}`)
        ).status
      ).toBe(403)
      expect(
        (
          await request(app)
            .get('/api/users/assignees')
            .set('Authorization', `Bearer ${engineerToken}`)
        ).status
      ).toBe(200)

      const selfDemote = await request(app)
        .patch(`/api/users/${adminUser.id}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: 'viewer' })
      expect(selfDemote.status).toBe(400)
    })
  })

  describe('Services, Health, and Delete Protection', () => {
    test('admin can CRUD services and duplicate name returns 409', async () => {
      const engCreate = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ name: 'Payments', description: 'Handles billing' })
      expect(engCreate.status).toBe(403)

      const create = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Payments', description: 'Handles billing' })
      expect(create.status).toBe(201)
      const serviceId = create.body.data.service.id
      expect(create.body.data.service.health).toBe('Operational')

      const dup = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Payments', description: 'Duplicate' })
      expect(dup.status).toBe(409)

      const invalidId = await request(app)
        .patch('/api/services/not-valid-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated' })
      expect(invalidId.status).toBe(400)

      const updated = await request(app)
        .patch(`/api/services/${serviceId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ description: 'Handles payments & refunds' })
      expect(updated.status).toBe(200)
      expect(updated.body.data.service.description).toBe('Handles payments & refunds')

      const del = await request(app)
        .delete(`/api/services/${serviceId}`)
        .set('Authorization', `Bearer ${adminToken}`)
      expect(del.status).toBe(200)
    })

    test('service with incidents cannot be deleted (409) and reports health correctly', async () => {
      const svcRes = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Checkout', description: 'Checkout API' })
      const serviceId = svcRes.body.data.service.id

      const incRes = await request(app)
        .post('/api/incidents')
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({
          title: 'Checkout outage',
          description: 'All checkout calls returning 500',
          serviceId,
          severity: 'SEV1',
        })
      const incidentId = incRes.body.data.incident.id

      const listDown = await request(app)
        .get('/api/services')
        .set('Authorization', `Bearer ${viewerToken}`)
      expect(listDown.body.data.services[0].health).toBe('Down')

      await request(app)
        .patch(`/api/incidents/${incidentId}/status`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ status: 'Investigating' })
      await request(app)
        .patch(`/api/incidents/${incidentId}/status`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ status: 'Mitigated' })

      const listDegraded = await request(app)
        .get('/api/services')
        .set('Authorization', `Bearer ${viewerToken}`)
      expect(listDegraded.body.data.services[0].health).toBe('Degraded')

      const delConflict = await request(app)
        .delete(`/api/services/${serviceId}`)
        .set('Authorization', `Bearer ${adminToken}`)
      expect(delConflict.status).toBe(409)
    })
  })

  describe('Incidents, Lifecycle, Postmortem, SLA, Timeline, and Dashboard', () => {
    test('enforces assignee role, demotion guard, SLA math, status transitions, postmortem, read-only Closed, and dashboard metrics', async () => {
      const svcRes = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Auth API', description: 'Authentication service' })
      const serviceId = svcRes.body.data.service.id

      // Viewer cannot create incidents
      const viewerCreate = await request(app)
        .post('/api/incidents')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          title: 'Blocked',
          description: 'Viewer cannot create',
          serviceId,
          severity: 'SEV3',
        })
      expect(viewerCreate.status).toBe(403)

      // Viewer cannot be assigned
      const badAssignee = await request(app)
        .post('/api/incidents')
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({
          title: 'Bad assignee',
          description: 'Trying to assign a viewer',
          serviceId,
          severity: 'SEV2',
          assigneeId: viewerUser.id,
        })
      expect(badAssignee.status).toBe(400)

      // Create SEV3 incident assigned to engineer
      const createRes = await request(app)
        .post('/api/incidents')
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({
          title: 'Slow logins',
          description: 'P95 latency above 3s',
          serviceId,
          severity: 'SEV3',
          assigneeId: engineerUser.id,
        })
      expect(createRes.status).toBe(201)
      const incident = createRes.body.data.incident
      const createdMs = new Date(incident.createdAt).getTime()
      const dueMs = new Date(incident.responseDueAt).getTime()
      expect(Math.round((dueMs - createdMs) / 60000)).toBe(240)

      // Cannot demote engineer while they have an unresolved assigned incident
      const demoteFail = await request(app)
        .patch(`/api/users/${engineerUser.id}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: 'viewer' })
      expect(demoteFail.status).toBe(409)

      // Severity change recalculates responseDueAt (SEV1 = 15 min)
      const sevRes = await request(app)
        .patch(`/api/incidents/${incident.id}`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ severity: 'SEV1' })
      expect(sevRes.status).toBe(200)
      const newDueMs = new Date(sevRes.body.data.incident.responseDueAt).getTime()
      expect(Math.round((newDueMs - createdMs) / 60000)).toBe(15)

      // Cannot edit postmortem before Resolved
      const earlyPm = await request(app)
        .patch(`/api/incidents/${incident.id}`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ postmortemCause: 'DB lock' })
      expect(earlyPm.status).toBe(400)

      // Cannot skip Open -> Mitigated
      const skipRes = await request(app)
        .patch(`/api/incidents/${incident.id}/status`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ status: 'Mitigated' })
      expect(skipRes.status).toBe(400)

      // Force overdue check by setting responseDueAt into the past while Open
      await prisma.incident.update({
        where: { id: incident.id },
        data: { responseDueAt: new Date(Date.now() - 60000) },
      })
      const dashOverdue = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${viewerToken}`)
      expect(dashOverdue.status).toBe(200)
      expect(dashOverdue.body.data.overdueCount).toBe(1)
      expect(dashOverdue.body.data.unresolvedBySeverity).toEqual({
        SEV1: 1,
        SEV2: 0,
        SEV3: 0,
      })

      // Move forward step by step: Open -> Investigating -> Mitigated -> Resolved
      for (const nextStatus of ['Investigating', 'Mitigated']) {
        const res = await request(app)
          .patch(`/api/incidents/${incident.id}/status`)
          .set('Authorization', `Bearer ${engineerToken}`)
          .send({ status: nextStatus })
        expect(res.status).toBe(200)
      }

      // Cannot go back: Mitigated -> Investigating
      const backRes = await request(app)
        .patch(`/api/incidents/${incident.id}/status`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ status: 'Investigating' })
      expect(backRes.status).toBe(400)

      // Resolve sets resolvedAt
      const resolvedRes = await request(app)
        .patch(`/api/incidents/${incident.id}/status`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ status: 'Resolved' })
      expect(resolvedRes.status).toBe(200)
      expect(resolvedRes.body.data.incident.resolvedAt).toBeTruthy()

      // Cannot close without all 3 postmortem fields
      const closeWithoutPm = await request(app)
        .patch(`/api/incidents/${incident.id}/status`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ status: 'Closed' })
      expect(closeWithoutPm.status).toBe(400)

      // Save postmortem (only 2 fields still blocks close)
      await request(app)
        .patch(`/api/incidents/${incident.id}`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({
          postmortemCause: 'Missing DB index',
          postmortemFix: 'Added compound index',
        })
      const closeIncomplete = await request(app)
        .patch(`/api/incidents/${incident.id}/status`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ status: 'Closed' })
      expect(closeIncomplete.status).toBe(400)

      // Complete all 3 fields, add comment, and close
      await request(app)
        .patch(`/api/incidents/${incident.id}`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ postmortemPrevention: 'Add query plan check to CI' })

      const commentRes = await request(app)
        .post(`/api/incidents/${incident.id}/timeline`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ message: 'Verified latency back to normal' })
      expect(commentRes.status).toBe(201)

      const closeRes = await request(app)
        .patch(`/api/incidents/${incident.id}/status`)
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({ status: 'Closed' })
      expect(closeRes.status).toBe(200)

      // Closed incident is read only
      expect(
        (
          await request(app)
            .patch(`/api/incidents/${incident.id}`)
            .set('Authorization', `Bearer ${engineerToken}`)
            .send({ title: 'Should fail' })
        ).status
      ).toBe(409)
      expect(
        (
          await request(app)
            .patch(`/api/incidents/${incident.id}/status`)
            .set('Authorization', `Bearer ${engineerToken}`)
            .send({ status: 'Resolved' })
        ).status
      ).toBe(409)
      expect(
        (
          await request(app)
            .post(`/api/incidents/${incident.id}/timeline`)
            .set('Authorization', `Bearer ${engineerToken}`)
            .send({ message: 'Late comment' })
        ).status
      ).toBe(409)

      // Timeline captured created, severity, 4 status transitions, and 1 comment
      const timelineRes = await request(app)
        .get(`/api/incidents/${incident.id}/timeline`)
        .set('Authorization', `Bearer ${viewerToken}`)
      expect(timelineRes.status).toBe(200)
      const types = timelineRes.body.data.entries.map((entry) => entry.type)
      expect(types).toEqual([
        'created',
        'severity',
        'status',
        'status',
        'status',
        'comment',
        'status',
      ])

      // Search & filter works
      const searchRes = await request(app)
        .get('/api/incidents')
        .query({ search: 'slow', status: 'Closed', severity: 'SEV1', service: serviceId, page: 1, limit: 10 })
        .set('Authorization', `Bearer ${viewerToken}`)
      expect(searchRes.status).toBe(200)
      expect(searchRes.body.data.items).toHaveLength(1)
      expect(searchRes.body.data.pagination.total).toBe(1)

      // Dashboard now shows 0 unresolved, 0 overdue, and numeric average resolution minutes
      const dashFinal = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${viewerToken}`)
      expect(dashFinal.body.data.totalUnresolved).toBe(0)
      expect(dashFinal.body.data.overdueCount).toBe(0)
      expect(typeof dashFinal.body.data.averageResolutionMinutes).toBe('number')

      // Now that the incident is closed, engineer can be demoted to viewer
      const demoteOk = await request(app)
        .patch(`/api/users/${engineerUser.id}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: 'viewer' })
      expect(demoteOk.status).toBe(200)
      expect(demoteOk.body.data.user.role).toBe('viewer')
    })
  })
})
