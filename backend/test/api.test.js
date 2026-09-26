const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../server');
const { connectDB, disconnectDB } = require('../src/db');

test.before(async () => {
  await connectDB();
});

test.after(async () => {
  await disconnectDB();
});

test('health endpoint works', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('subscribe and recommendations endpoints work together', async () => {
  const email = 'test.user@example.com';

  const subscribeRes = await request(app)
    .post('/api/subscribe')
    .send({ email, source: 'test' });

  assert.equal(subscribeRes.status, 201);
  assert.equal(subscribeRes.body.subscriber.email, email.toLowerCase());
  assert.ok(Array.isArray(subscribeRes.body.recommendations));
  assert.ok(subscribeRes.body.recommendations.length > 0);

  const recommendationsRes = await request(app)
    .get('/api/recommendations')
    .query({ email });

  assert.equal(recommendationsRes.status, 200);
  assert.deepEqual(recommendationsRes.body.recommendations, subscribeRes.body.recommendations);
});
