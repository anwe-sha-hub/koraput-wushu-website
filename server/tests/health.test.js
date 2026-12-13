import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import express from 'express';
import { connectDB } from '../src/config/db.js';
import healthRouter from '../src/routes/health.js';

test('GET /api/health returns ok status and disconnected db when not connected', async () => {
  const app = express();
  app.use('/api/health', healthRouter);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));

  try {
    const { port } = server.address();
    const res = await fetch(`http://127.0.0.1:${port}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.db, 'disconnected');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('connectDB throws a clear error when MONGODB_URI is missing', async () => {
  await assert.rejects(() => connectDB(''), {
    message: 'MONGODB_URI is missing. Check server/.env',
  });
});
