import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from './src/app.js';

test('GET /api/health returns API status', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'ok');
  assert.equal(response.body.application, 'CloudOps API');
});

test('unknown API route returns 404 JSON', async () => {
  const response = await request(app).get('/api/not-a-route');
  assert.equal(response.status, 404);
  assert.match(response.body.message, /Route not found/);
});
