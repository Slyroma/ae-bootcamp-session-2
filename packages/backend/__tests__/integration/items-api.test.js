const request = require('supertest');
const { app, db } = require('../../src/app');

afterAll(() => {
  if (db) {
    db.close();
  }
});

describe('Items API Integration Tests', () => {
  describe('GET /api/items', () => {
    it('should return 200 and an array of items', async () => {
      const response = await request(app).get('/api/items');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should return items with id, name, and created_at fields', async () => {
      const response = await request(app).get('/api/items');
      expect(response.status).toBe(200);
      expect(response.body.length).toBeGreaterThan(0);
      const item = response.body[0];
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('name');
      expect(item).toHaveProperty('created_at');
    });
  });

  describe('POST /api/items', () => {
    it('should create a new item and return 201', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({ name: 'Integration Test Item' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Integration Test Item');
    });

    it('should return 400 when name is missing', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({})
        .set('Accept', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Item name is required');
    });
  });

  describe('DELETE /api/items/:id', () => {
    it('should delete an existing item and return 200', async () => {
      const createResponse = await request(app)
        .post('/api/items')
        .send({ name: 'Item to Delete' })
        .set('Accept', 'application/json');
      expect(createResponse.status).toBe(201);
      const { id } = createResponse.body;

      const deleteResponse = await request(app).delete(`/api/items/${id}`);
      expect(deleteResponse.status).toBe(200);
      expect(deleteResponse.body).toEqual({ message: 'Item deleted successfully', id });
    });

    it('should return 404 for a non-existent item', async () => {
      const response = await request(app).delete('/api/items/999999');
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Item not found');
    });
  });
});
