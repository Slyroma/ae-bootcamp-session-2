const request = require('supertest');
const { createApp } = require('../src/app');
const { createDatabase } = require('../src/database');

describe('application', () => {
  let database;

  afterEach(() => {
    database.close();
  });

  test('reports that the server is healthy', async () => {
    database = createDatabase();
    const app = createApp({ database });

    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', message: 'Backend server is running' });
  });
});