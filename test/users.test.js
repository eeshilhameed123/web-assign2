const { describe, it, before, afterEach, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const server = require('../src/app');
const { dbPool, initializeDatabase } = require('../src/db');

describe('POST /users Integration Suite', () => {
  const sampleEmail = 'zara.khalid@example.com';

  before(async () => {
    await initializeDatabase();
  });

  afterEach(async () => {
    await dbPool.query('DELETE FROM users WHERE email = $1', [sampleEmail]);
  });

  after(async () => {
    await dbPool.end();
  });

  it('should insert a new user into PostgreSQL and verify storage', async () => {
    const payload = {
      full_name: 'Zara Khalid',
      email: sampleEmail,
    };

    const response = await request(server)
      .post('/users')
      .send(payload)
      .expect(201);

    assert.equal(response.body.status, 'created');
    assert.equal(response.body.user.full_name, payload.full_name);
    assert.equal(response.body.user.email, payload.email);

    const dbCheck = await dbPool.query(
      'SELECT id, full_name, email FROM users WHERE email = $1',
      [sampleEmail]
    );

    assert.equal(dbCheck.rows.length, 1);
    assert.equal(dbCheck.rows[0].full_name, payload.full_name);
  });
});