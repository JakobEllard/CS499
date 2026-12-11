import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { pool } from '../db.js';

beforeEach(async () => {
  // Safety guard: never empty a table in any database except the test one
  const { rows } = await pool.query('SELECT current_database() AS name');
  if (rows[0].name !== 'task_manager_test') {
    throw new Error(`Refusing to run tests on database "${rows[0].name}"`);
  }

  await pool.query('TRUNCATE tasks'); // every test starts with an empty table
});

afterAll(async () => {
  await pool.end(); // lets the test run exit
});

// Helper: put a task straight into the database
async function addTask(text = 'Seed task', completed = false) {
  const { rows } = await pool.query(
    'INSERT INTO tasks (text, completed) VALUES ($1, $2) ' +
      'RETURNING id, text, completed',
    [text, completed]
  );
  return rows[0];
}

describe('GET /api/tasks', () => {
  it('returns the tasks stored in the database', async () => {
    await addTask('Study Express', true);

    const res = await request(app).get('/api/tasks');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ text: 'Study Express', completed: true });
  });
});

describe('POST /api/tasks', () => {
  it('creates a task with trimmed text and saves it', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ text: ' Write tests ' });

    expect(res.statusCode).toBe(201);
    expect(res.body.text).toBe('Write tests');

    const { rows } = await pool.query('SELECT text FROM tasks');
    expect(rows).toEqual([{ text: 'Write tests' }]);
  });

  it('returns 400 and saves nothing when text is blank', async () => {
    const res = await request(app).post('/api/tasks').send({ text: ' ' });

    expect(res.statusCode).toBe(400);

    const { rows } = await pool.query('SELECT * FROM tasks');
    expect(rows).toHaveLength(0);
  });
});




// TODO tasks from part 5
describe('POST /api/tasks (more cases)', () => {
  it('returns 400 when text is missing', async () => {
    // TODO: send an empty object {}
    const res = await request(app).post('/api/tasks').send({});

    // TODO: expect status 400
    expect(res.statusCode).toBe(400);
    // TODO: query the table and expect it to be empty
    const { rows } = await pool.query('SELECT * FROM tasks');
    expect(rows).toHaveLength(0);
  });

  it('returns 400 when text is longer than 200 characters', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ text: 'a'.repeat(201) });

    expect(res.statusCode).toBe(400);
  });

  it('stores SQL-looking text as plain text and deletes nothing', async () => {
    await addTask('Existing task');
    const attack = "x'); DELETE FROM tasks; --";

    const res = await request(app).post('/api/tasks').send({ text: attack });

    expect(res.statusCode).toBe(201);

    const { rows } = await pool.query('SELECT text FROM tasks');
    expect(rows).toHaveLength(2);
    expect(rows.map((r) => r.text)).toContain(attack);
  });
});

describe('PATCH /api/tasks/:id', () => {
  it('marks a task completed', async () => {
    const task = await addTask('Practice');
    // TODO: send PATCH to `/api/tasks/${task.id}` with { completed: true }
        const res = await request(app)
    .patch(`/api/tasks/${task.id}`)
    .send({ completed: true })
    // TODO: expect status 200 and res.body.completed to be true
    expect(res.statusCode).toBe(200);
    expect(res.body.completed).toBe(true);
    // TODO: query the table and expect that row's completed to be true
    const { rows } = await pool.query(
      'SELECT completed FROM tasks WHERE id = $1',
      [task.id]
    );
    expect(rows).toEqual([{ completed: true }])
  });

  it('returns 404 for an unknown ID', async () => {
    const task = await addTask('Practice');
    // TODO: PATCH /api/tasks/00000000-0000-0000-0000-000000000000
    const res = await request(app)
    .patch('/api/tasks/00000000-0000-0000-0000-000000000000')
    .send({ completed: true })
    // with { completed: true }, and expect status 404
    expect(res.statusCode).toBe(404);
    
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes the task', async () => {
    const task = await addTask('Delete me');
    // TODO: DELETE `/api/tasks/${task.id}` and expect status 204
    const res = await request(app)
    .delete(`/api/tasks/${task.id}`)
    expect(res.statusCode).toBe(204);
    // TODO: query the table and expect it to be empty
    const { rows } = await pool.query('SELECT * FROM tasks');
    expect(rows).toHaveLength(0);
  });

  it('returns 404 for an unknown ID', async () => {

    // TODO: DELETE /api/tasks/00000000-0000-0000-0000-000000000000
    const res = await request(app)
    .delete('/api/tasks/00000000-0000-0000-0000-000000000000')
    expect(res.statusCode).toBe(404);
    // and expect status 404
  });
});