import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import test from 'node:test';
import proxyaddr from 'proxy-addr';
import { createApp } from '../src/app.js';
import { getEnquiryConfig, getServerConfig, getTrustProxy } from '../src/config/env.js';
import errorHandler from '../src/middleware/errorHandler.js';
import { startServer } from '../src/startServer.js';

const CLIENT_URI = 'http://localhost:5173';

async function withServer(app, callback) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));

  try {
    const { port } = server.address();
    await callback(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test('app can be initialized without connecting to MongoDB or listening', () => {
  const app = createApp({ clientUri: CLIENT_URI });

  assert.equal(typeof app, 'function');
});

test('getServerConfig requires MongoDB and client origin configuration', () => {
  assert.throws(() => getServerConfig({}), {
    message: 'Missing required environment variable(s): MONGODB_URI, CLIENT_URI',
  });
});

test('getServerConfig validates client origin and port', () => {
  const baseEnv = { MONGODB_URI: 'mongodb://localhost/kdwa', CLIENT_URI };

  assert.deepEqual(getServerConfig(baseEnv), {
    mongodbUri: 'mongodb://localhost/kdwa',
    clientUri: CLIENT_URI,
    port: 4000,
    trustProxy: false,
  });
  assert.throws(() => getServerConfig({ ...baseEnv, CLIENT_URI: 'https://example.com/path' }), {
    message: 'CLIENT_URI must be an HTTP(S) origin without a path',
  });
  assert.throws(() => getServerConfig({ ...baseEnv, PORT: '0' }), {
    message: 'PORT must be an integer between 1 and 65535',
  });
});

test('getServerConfig rejects malformed client and MongoDB URIs', () => {
  const baseEnv = { MONGODB_URI: 'mongodb://localhost/kdwa', CLIENT_URI };

  for (const clientUri of ['not a url', 'ftp://example.com', 'http://example.com/path']) {
    assert.throws(() => getServerConfig({ ...baseEnv, CLIENT_URI: clientUri }), {
      message: 'CLIENT_URI must be an HTTP(S) origin without a path',
    });
  }

  for (const mongodbUri of ['http://localhost/kdwa', 'mongodb://', 'mongodb+srv://']) {
    assert.throws(() => getServerConfig({ ...baseEnv, MONGODB_URI: mongodbUri }), {
      message: 'MONGODB_URI must use mongodb:// or mongodb+srv:// with a host',
    });
  }

  const replicaSetUri = 'mongodb://host1:27017,host2:27017/kdwa';
  assert.equal(
    getServerConfig({ ...baseEnv, MONGODB_URI: replicaSetUri }).mongodbUri,
    replicaSetUri
  );
});

test('TRUST_PROXY accepts disabled mode, bounded hops and Express-compilable proxy IPs', () => {
  assert.equal(getTrustProxy({}), false);
  assert.equal(getTrustProxy({ TRUST_PROXY: 'false' }), false);
  const trustedProxyList = getTrustProxy({
    TRUST_PROXY: '127.0.0.1, 10.10.0.0/16, 2001:db8:1::/48',
  });
  assert.equal(getTrustProxy({ TRUST_PROXY: '1' }), 1);
  assert.equal(getTrustProxy({ TRUST_PROXY: '5' }), 5);
  assert.deepEqual(trustedProxyList, ['127.0.0.1', '10.10.0.0/16', '2001:db8:1::/48']);

  assert.doesNotThrow(() => proxyaddr.compile(trustedProxyList));
  for (const value of [false, 1, 5, trustedProxyList]) {
    const app = express();
    assert.doesNotThrow(() => app.set('trust proxy', value));
    assert.equal(typeof app.get('trust proxy fn'), 'function');
  }
});

test('TRUST_PROXY rejects permissive, unsupported and malformed proxy values', () => {
  for (const TRUST_PROXY of [
    'true',
    'yes',
    '6',
    'localhost',
    'proxy.internal',
    '999.1.1.1',
    '10.0.0.1/33',
    '0.0.0.0/0',
    '0.0.0.0/1',
    '10.0.0.0/8',
    '10.0.0.0/15',
    '::/0',
    '::/1',
    '2001:db8::/32',
    '2001:db8::/47',
    '2001:db8::1/129',
    '127.0.0.1,,10.0.0.1',
  ]) {
    assert.throws(() => getTrustProxy({ TRUST_PROXY }));
  }

  assert.throws(
    () =>
      getServerConfig({
        MONGODB_URI: 'mongodb://localhost/kdwa',
        CLIENT_URI,
        TRUST_PROXY: 'localhost',
      }),
    /TRUST_PROXY/
  );
});

test('enquiry SMTP and rate-limit settings are optional and validated', () => {
  assert.deepEqual(getEnquiryConfig({}), {
    notificationEmail: null,
    fromEmail: null,
    smtp: null,
    rateLimit: { max: 5, windowMs: 900000 },
    duplicateWindowMinutes: 10,
  });

  assert.throws(() => getEnquiryConfig({ ENQUIRY_RATE_LIMIT_MAX: '0' }), {
    message: 'ENQUIRY_RATE_LIMIT_MAX must be a positive integer',
  });
  assert.throws(() => getEnquiryConfig({ ENQUIRY_NOTIFICATION_EMAIL: 'not-an-email' }), {
    message: 'ENQUIRY_NOTIFICATION_EMAIL must be a valid email address',
  });
});

test('CORS allows only the configured client origin', async () => {
  const app = createApp({ clientUri: CLIENT_URI });

  await withServer(app, async (baseUrl) => {
    const allowedResponse = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: CLIENT_URI },
    });
    const blockedResponse = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://unapproved.example' },
    });

    assert.equal(allowedResponse.headers.get('access-control-allow-origin'), CLIENT_URI);
    assert.equal(blockedResponse.headers.get('access-control-allow-origin'), null);
  });
});

test('CORS preflight accepts only the configured client origin', async () => {
  const app = createApp({ clientUri: CLIENT_URI });
  const preflightHeaders = {
    'Access-Control-Request-Method': 'GET',
    Origin: CLIENT_URI,
  };

  await withServer(app, async (baseUrl) => {
    const allowedResponse = await fetch(`${baseUrl}/api/health`, {
      method: 'OPTIONS',
      headers: preflightHeaders,
    });
    const blockedResponse = await fetch(`${baseUrl}/api/health`, {
      method: 'OPTIONS',
      headers: { ...preflightHeaders, Origin: 'https://unapproved.example' },
    });

    assert.equal(allowedResponse.status, 204);
    assert.equal(allowedResponse.headers.get('access-control-allow-origin'), CLIENT_URI);
    assert.match(allowedResponse.headers.get('access-control-allow-methods'), /\bGET\b/);
    assert.equal(blockedResponse.headers.get('access-control-allow-origin'), null);
  });
});

test('unknown routes return the standard not-found error envelope', async () => {
  const app = createApp({ clientUri: CLIENT_URI });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/missing`);

    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: { message: 'Not found' } });
  });
});

test('request parsing errors use the centralized error response', async () => {
  const app = createApp({ clientUri: CLIENT_URI });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/health`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"invalid":',
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      error: { message: 'Request could not be processed' },
    });
  });
});

test('server does not listen if the database connection fails', async () => {
  let didListen = false;
  const connectionError = new Error('MongoDB is unavailable');

  await assert.rejects(
    startServer({
      config: {
        mongodbUri: 'mongodb://localhost/kdwa',
        clientUri: CLIENT_URI,
        port: 4000,
      },
      connect: async () => {
        throw connectionError;
      },
      listenApplication: () => {
        didListen = true;
      },
    }),
    (error) => error === connectionError
  );

  assert.equal(didListen, false);
});

test('error handler hides internal errors and supports explicit public client messages', () => {
  function createResponse() {
    return {
      statusCode: 200,
      body: undefined,
      status(statusCode) {
        this.statusCode = statusCode;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      },
    };
  }

  const originalConsoleError = console.error;
  console.error = () => {};

  try {
    const internalResponse = createResponse();
    errorHandler(new Error('private database detail'), {}, internalResponse, () => {});
    assert.equal(internalResponse.statusCode, 500);
    assert.deepEqual(internalResponse.body, {
      error: { message: 'Internal server error' },
    });

    const sentResponse = createResponse();
    sentResponse.headersSent = true;
    const sentError = new Error('already sent');
    let forwardedError;
    errorHandler(sentError, {}, sentResponse, (error) => {
      forwardedError = error;
    });
    assert.equal(forwardedError, sentError);
    assert.equal(sentResponse.statusCode, 200);
    assert.equal(sentResponse.body, undefined);

    const clientResponse = createResponse();
    errorHandler(
      { status: 400, message: 'parser detail', publicMessage: 'Invalid request body' },
      {},
      clientResponse,
      () => {}
    );
    assert.equal(clientResponse.statusCode, 400);
    assert.deepEqual(clientResponse.body, {
      error: { message: 'Invalid request body' },
    });
  } finally {
    console.error = originalConsoleError;
  }
});
