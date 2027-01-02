import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { getServerConfig } from '../src/config/env.js';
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
