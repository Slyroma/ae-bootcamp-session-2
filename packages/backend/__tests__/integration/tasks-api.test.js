const request = require('supertest');
const { createApp } = require('../../src/app');
const { createDatabase } = require('../../src/database');

describe('tasks API', () => {
  let app;
  let database;

  beforeEach(() => {
    database = createDatabase();
    app = createApp({ database });
  });

  afterEach(() => {
    database.close();
  });

  async function createTask(task = { name: 'Prepare demo' }) {
    const response = await request(app).post('/api/tasks').send(task);
    expect(response.status).toBe(201);
    return response.body;
  }

  test('creates and lists a task with an optional due date', async () => {
    const createdTask = await createTask({ name: '  Prepare demo  ', dueDate: '2026-08-24' });

    expect(createdTask).toEqual({
      id: expect.any(Number),
      name: 'Prepare demo',
      dueDate: '2026-08-24',
      isCompleted: false,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });

    const listResponse = await request(app).get('/api/tasks');
    expect(listResponse.status).toBe(200);
    expect(listResponse.body).toEqual([createdTask]);
  });

  test.each([
    [{}, 'Task name is required'],
    [{ name: '   ' }, 'Task name is required'],
    [{ name: 'Prepare demo', dueDate: '2026-02-30' }, 'Due date is invalid'],
    [{ name: 'Prepare demo', priority: 'high' }, 'Request contains unsupported fields'],
  ])('rejects invalid create payload %p', async (payload, message) => {
    const response = await request(app).post('/api/tasks').send(payload);

    expect(response.status).toBe(400);
    expect(response.body.error).toEqual(expect.objectContaining({
      code: 'VALIDATION_ERROR',
      message,
    }));
  });

  test('edits a task and marks it complete', async () => {
    const task = await createTask();

    const response = await request(app)
      .patch(`/api/tasks/${task.id}`)
      .send({ name: 'Present demo', dueDate: '2026-08-25', isCompleted: true });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.objectContaining({
      id: task.id,
      name: 'Present demo',
      dueDate: '2026-08-25',
      isCompleted: true,
    }));
  });

  test('clears an existing due date', async () => {
    const task = await createTask({ name: 'Prepare demo', dueDate: '2026-08-24' });

    const response = await request(app)
      .patch(`/api/tasks/${task.id}`)
      .send({ dueDate: null });

    expect(response.status).toBe(200);
    expect(response.body.dueDate).toBeNull();
  });

  test('sorts incomplete dated tasks before undated and completed tasks', async () => {
    const undatedTask = await createTask({ name: 'Undated task' });
    await createTask({ name: 'Later task', dueDate: '2026-08-30' });
    await createTask({ name: 'Earlier task', dueDate: '2026-08-21' });
    const completedTask = await createTask({ name: 'Completed task', dueDate: '2026-08-20' });
    await request(app).patch(`/api/tasks/${completedTask.id}`).send({ isCompleted: true });

    const response = await request(app).get('/api/tasks?sort=dueDate');

    expect(response.status).toBe(200);
    expect(response.body.map((task) => task.name)).toEqual([
      'Earlier task',
      'Later task',
      undatedTask.name,
      completedTask.name,
    ]);
  });

  test('supports newest and oldest sort orders', async () => {
    await createTask({ name: 'First task' });
    await createTask({ name: 'Second task' });

    const newestResponse = await request(app).get('/api/tasks?sort=newest');
    const oldestResponse = await request(app).get('/api/tasks?sort=oldest');

    expect(newestResponse.body.map((task) => task.name)).toEqual(['Second task', 'First task']);
    expect(oldestResponse.body.map((task) => task.name)).toEqual(['First task', 'Second task']);
  });

  test('rejects an unsupported sort order', async () => {
    const response = await request(app).get('/api/tasks?sort=name');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  test.each([
    ['patch', '/api/tasks/not-a-number'],
    ['delete', '/api/tasks/0'],
  ])('rejects invalid IDs for %s requests', async (method, path) => {
    const response = await request(app)[method](path).send({ name: 'Updated task' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('returns not found when editing a missing task', async () => {
    const response = await request(app).patch('/api/tasks/999').send({ name: 'Updated task' });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  test('deletes an existing task', async () => {
    const task = await createTask();

    const deleteResponse = await request(app).delete(`/api/tasks/${task.id}`);
    expect(deleteResponse.status).toBe(204);

    const listResponse = await request(app).get('/api/tasks');
    expect(listResponse.body).toEqual([]);
  });
});