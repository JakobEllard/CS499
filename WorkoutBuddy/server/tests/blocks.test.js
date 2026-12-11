import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { app } from '../app.js'
import { pool } from '../db.js'

beforeEach(async () => {
  // Safety guard: never empty a table in any database except the test one
  const { rows } = await pool.query('SELECT current_database() AS name')
  if (rows[0].name !== 'workout_buddy_test') {
    throw new Error(`Refusing to run tests on database "${rows[0].name}"`)
  }
  await pool.query('TRUNCATE blocks') // every test starts with an empty table
})

afterAll(async () => {
  await pool.end() // lets the test run exit
})

// Helper: put a block straight into the database
async function addBlock(name = 'Seed block', days = []) {
  const { rows } = await pool.query(
    'INSERT INTO blocks (name, goal, planned_days, days) ' +
      "VALUES ($1, 'surplus', 30, $2::jsonb) " +
      'RETURNING id, name, goal, planned_days, days',
    [name, JSON.stringify(days)]
  )
  return rows[0]
}

// Helper: a valid request body for POST /api/blocks
const blockBody = (overrides = {}) => ({
  name: 'Summer bulk',
  goal: 'surplus',
  plannedDays: 30,
  days: [{ type: 'Upper', setCount: 2, exercises: [] }],
  ...overrides,
})

describe('GET /api/blocks/latest', () => {
  it('returns the newest block stored in the database', async () => {
    await addBlock('Old block')
    await addBlock('New block')

    const res = await request(app).get('/api/blocks/latest')

    expect(res.statusCode).toBe(200)
    expect(res.body).toMatchObject({ name: 'New block', goal: 'surplus', plannedDays: 30 })
  })

  it('returns null when no block exists', async () => {
    const res = await request(app).get('/api/blocks/latest')

    expect(res.statusCode).toBe(200)
    expect(res.body).toBeNull()
  })
})

describe('POST /api/blocks', () => {
  it('creates a block with trimmed name and saves it', async () => {
    const res = await request(app)
      .post('/api/blocks')
      .send(blockBody({ name: '  Summer bulk  ' }))

    expect(res.statusCode).toBe(201)
    expect(res.body.name).toBe('Summer bulk')

    const { rows } = await pool.query('SELECT name FROM blocks')
    expect(rows).toEqual([{ name: 'Summer bulk' }])
  })

  it('returns 400 and saves nothing when name is blank', async () => {
    const res = await request(app).post('/api/blocks').send(blockBody({ name: '   ' }))

    expect(res.statusCode).toBe(400)

    const { rows } = await pool.query('SELECT * FROM blocks')
    expect(rows).toHaveLength(0)
  })
})

describe('POST /api/blocks (more cases)', () => {
  it('returns 400 when name is missing', async () => {
    const res = await request(app).post('/api/blocks').send({})

    expect(res.statusCode).toBe(400)

    const { rows } = await pool.query('SELECT * FROM blocks')
    expect(rows).toHaveLength(0)
  })

  it('returns 400 when name is longer than 100 characters', async () => {
    const res = await request(app)
      .post('/api/blocks')
      .send(blockBody({ name: 'a'.repeat(101) }))

    expect(res.statusCode).toBe(400)
  })

  it('stores SQL-looking text as plain text and deletes nothing', async () => {
    await addBlock('Existing block')
    const attack = "x'); DELETE FROM blocks; --"

    const res = await request(app).post('/api/blocks').send(blockBody({ name: attack }))

    expect(res.statusCode).toBe(201)

    const { rows } = await pool.query('SELECT name FROM blocks')
    expect(rows).toHaveLength(2)
    expect(rows.map((r) => r.name)).toContain(attack)
  })
})

describe('PUT /api/blocks/:id', () => {
  it('saves the days, including weight, reps and RPE', async () => {
    const block = await addBlock('Practice')
    const days = [
      {
        type: 'Upper',
        setCount: 1,
        exercises: [{ name: 'Bench Press', sets: [{ weight: '135', reps: '8', rpe: '9' }] }],
      },
    ]

    const res = await request(app).put(`/api/blocks/${block.id}`).send({ days })

    expect(res.statusCode).toBe(200)
    expect(res.body.days[0].exercises[0].sets[0].rpe).toBe('9')

    const { rows } = await pool.query('SELECT days FROM blocks WHERE id = $1', [block.id])
    expect(rows[0].days).toEqual(days)
  })

  it('returns 404 for an unknown ID', async () => {
    const res = await request(app)
      .put('/api/blocks/00000000-0000-0000-0000-000000000000')
      .send({ days: [] })

    expect(res.statusCode).toBe(404)
  })
})

describe('DELETE /api/blocks/:id', () => {
  it('deletes the block', async () => {
    const block = await addBlock('Delete me')

    const res = await request(app).delete(`/api/blocks/${block.id}`)

    expect(res.statusCode).toBe(204)

    const { rows } = await pool.query('SELECT * FROM blocks')
    expect(rows).toHaveLength(0)
  })

  it('returns 404 for an unknown ID', async () => {
    const res = await request(app).delete('/api/blocks/00000000-0000-0000-0000-000000000000')

    expect(res.statusCode).toBe(404)
  })
})
