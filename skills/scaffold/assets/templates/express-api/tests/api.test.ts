import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/index.js';

describe('Health API', () => {
  it('GET /health returns status ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.timestamp).toBeDefined();
  });
});

describe('Users API', () => {
  it('GET /api/users returns empty array initially', async () => {
    const response = await request(app).get('/api/users');
    expect(response.status).toBe(200);
    expect(response.body.users).toEqual([]);
  });

  it('POST /api/users creates a new user', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({ name: 'John Doe', email: 'john@example.com' });
    expect(response.status).toBe(201);
    expect(response.body.user.name).toBe('John Doe');
    expect(response.body.user.email).toBe('john@example.com');
    expect(response.body.user.id).toBeDefined();
  });

  it('POST /api/users returns 400 for invalid data', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({ name: '', email: 'invalid' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBeDefined();
  });
});
