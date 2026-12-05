const request = require('supertest');
const server = require('../src/app');
const { dbPool, initializeDatabase } = require('../src/db');

describe('POST /users Integration Test', () => {
  const testUser = {
    full_name: 'Test User',
    email: 'testuser.integration@example.com',
  };

  beforeAll(async () => {
    await initializeDatabase();
    await dbPool.query('DELETE FROM users WHERE email = $1', [testUser.email]);
  });

  afterAll(async () => {
    await dbPool.query('DELETE FROM users WHERE email = $1', [testUser.email]);
    await dbPool.end();
  });

  test('should register a new user and store it in PostgreSQL', async () => {
    const response = await request(server)
      .post('/users')
      .send(testUser);

    expect(response.statusCode).toBe(201);
    expect(response.body.status).toBe('created');
    expect(response.body.user.email).toBe(testUser.email);

    // Direct PostgreSQL check to verify user is stored in database
    const dbResult = await dbPool.query(
      'SELECT * FROM users WHERE email = $1',
      [testUser.email]
    );

    expect(dbResult.rows.length).toBe(1);
    expect(dbResult.rows[0].full_name).toBe(testUser.full_name);
    expect(dbResult.rows[0].email).toBe(testUser.email);
  });
});