import assert from 'node:assert/strict';
import http from 'node:http';
import test, { after, before, beforeEach } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { createEnquiryRateLimiter } from '../src/middleware/enquiryRateLimit.js';
import Enquiry, { createEnquiryDedupeKey } from '../src/models/Enquiry.js';

const CLIENT_URI = 'http://localhost:5173';

let mongoServer;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Enquiry.init();
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Enquiry.deleteMany({});
});

function createTestApp(options = {}) {
  const rateLimiter =
    options.rateLimiter ||
    createEnquiryRateLimiter({
      max: options.rateLimitMax ?? 5,
      windowMs: options.rateLimitWindowMs ?? 900000,
    });

  return createApp({
    clientUri: CLIENT_URI,
    trustProxy: options.trustProxy ?? false,
    enquiryConfig: {
      notificationEmail: 'notify@example.test',
      fromEmail: 'from@example.test',
      smtp: options.smtp ?? null,
      rateLimit: {
        max: options.rateLimitMax ?? 5,
        windowMs: options.rateLimitWindowMs ?? 900000,
      },
      duplicateWindowMinutes: options.duplicateWindowMinutes ?? 10,
    },
    enquiryNotificationService: options.notificationService,
    enquiryRateLimiter: rateLimiter,
  });
}

async function withApp(options, callback) {
  const app = createTestApp(options);
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));

  try {
    await callback(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function post(baseUrl, payload, headers = {}) {
  return fetch(`${baseUrl}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(payload),
  });
}

const validPayload = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '+91 99999 99999',
  subject: 'General',
  message: 'Hello from Koraput',
  consent: true,
};

function countingNotificationService({ fail = false } = {}) {
  const calls = [];
  return {
    calls,
    enabled: true,
    async send(enquiry) {
      calls.push(enquiry);
      if (fail) {
        throw new Error('smtp down');
      }
      return { delivered: !fail, skipped: false };
    },
  };
}

test('POST /api/enquiries saves a valid enquiry and returns 201', async () => {
  const notificationService = countingNotificationService();

  await withApp({ notificationService }, async (baseUrl) => {
    const response = await post(baseUrl, validPayload);
    assert.equal(response.status, 201);

    const body = await response.json();
    assert.deepEqual(Object.keys(body).sort(), ['data', 'meta']);
    assert.equal(body.data.message, 'Enquiry submitted successfully.');
    assert.ok(body.data.id);
    assert.ok(body.data.submittedAt);

    const saved = await Enquiry.findById(body.data.id).lean();
    assert.ok(saved);
    assert.equal(saved.name, 'Ada Lovelace');
    assert.equal(saved.email, 'ada@example.com');
    assert.equal(saved.phone, '+91 99999 99999');
    assert.equal(saved.subject, 'General');
    assert.equal(saved.message, 'Hello from Koraput');
    assert.equal(saved.consent, true);
    assert.equal(saved.dedupeKey, createEnquiryDedupeKey(validPayload));
    assert.equal(notificationService.calls.length, 1);
  });
});

test('POST /api/enquiries rejects missing and invalid fields with 400', async () => {
  await withApp({}, async (baseUrl) => {
    const response = await post(baseUrl, {
      name: '',
      email: 'not-an-email',
      message: '',
      consent: false,
    });
    assert.equal(response.status, 400);

    const body = await response.json();
    assert.equal(body.error.message, 'Please check the form and try again.');
    assert.ok(body.error.fieldErrors.name);
    assert.ok(body.error.fieldErrors.email);
    assert.ok(body.error.fieldErrors.message);
    assert.ok(body.error.fieldErrors.consent);

    const consentResponse = await post(baseUrl, { ...validPayload, consent: 'true' });
    assert.equal(consentResponse.status, 400);
  });
});

test('POST /api/enquiries enforces field length limits', async () => {
  await withApp({}, async (baseUrl) => {
    const response = await post(baseUrl, {
      ...validPayload,
      name: 'A'.repeat(101),
      email: `${'a'.repeat(245)}@example.com`,
      phone: '1'.repeat(31),
      subject: 'S'.repeat(151),
      message: 'M'.repeat(5001),
    });

    assert.equal(response.status, 400);
    const body = await response.json();
    assert.ok(body.error.fieldErrors.name);
    assert.ok(body.error.fieldErrors.email);
    assert.ok(body.error.fieldErrors.phone);
    assert.ok(body.error.fieldErrors.subject);
    assert.ok(body.error.fieldErrors.message);
  });
});

test('POST /api/enquiries normalizes optional empty fields', async () => {
  await withApp({}, async (baseUrl) => {
    const response = await post(baseUrl, {
      ...validPayload,
      phone: '',
      subject: '',
    });
    assert.equal(response.status, 201);

    const body = await response.json();
    const saved = await Enquiry.findById(body.data.id).lean();
    assert.equal(saved.phone, null);
    assert.equal(saved.subject, null);
  });
});

test('POST /api/enquiries returns 409 for a genuine duplicate', async () => {
  const notificationService = countingNotificationService();

  await withApp({ notificationService, duplicateWindowMinutes: 10 }, async (baseUrl) => {
    const first = await post(baseUrl, validPayload);
    assert.equal(first.status, 201);

    const duplicate = await post(baseUrl, validPayload);
    assert.equal(duplicate.status, 409);
    assert.deepEqual(await duplicate.json(), {
      error: {
        message:
          'This enquiry appears to have been submitted recently. If this was not you, please try again in a few minutes.',
      },
    });
    assert.equal(notificationService.calls.length, 1);

    const differentMessage = await post(baseUrl, {
      ...validPayload,
      message: 'A different message',
    });
    assert.equal(differentMessage.status, 201);

    const differentSubject = await post(baseUrl, {
      ...validPayload,
      message: 'Hello from Koraput',
      subject: 'Different',
    });
    assert.equal(differentSubject.status, 201);

    const originalEnquiry = await Enquiry.findOne({
      email: validPayload.email,
      subject: validPayload.subject,
      message: validPayload.message,
    }).lean();
    await Enquiry.collection.updateOne(
      { _id: originalEnquiry._id },
      { $set: { createdAt: new Date(Date.now() - 20 * 60 * 1000) } }
    );

    const afterWindow = await post(baseUrl, validPayload);
    assert.equal(afterWindow.status, 201);
  });
});

test('POST /api/enquiries rejects identical submissions across a rolling-window boundary', async () => {
  const duplicateWindowMs = 10 * 60 * 1000;
  const originalNow = Date.now;
  let currentTime =
    Math.floor(originalNow() / duplicateWindowMs) * duplicateWindowMs + duplicateWindowMs - 1000;
  Date.now = () => currentTime;

  try {
    await withApp({ duplicateWindowMinutes: 10 }, async (baseUrl) => {
      const first = await post(baseUrl, validPayload);
      assert.equal(first.status, 201);

      currentTime += 2000;
      const retry = await post(baseUrl, validPayload);
      assert.equal(retry.status, 409);
      assert.equal(await Enquiry.countDocuments({}), 1);
    });
  } finally {
    Date.now = originalNow;
  }
});

test('POST /api/enquiries permits concurrent duplicate requests to persist only once', async () => {
  await withApp({}, async (baseUrl) => {
    const responses = await Promise.all([post(baseUrl, validPayload), post(baseUrl, validPayload)]);

    assert.deepEqual(responses.map((response) => response.status).sort(), [201, 409]);
    assert.equal(await Enquiry.countDocuments({}), 1);
  });
});

test('POST /api/enquiries applies IP-based rate limiting', async () => {
  const rateLimiter = createEnquiryRateLimiter({ max: 2, windowMs: 60000 });

  await withApp(
    { rateLimiter, trustProxy: 1, rateLimitMax: 2, rateLimitWindowMs: 60000 },
    async (baseUrl) => {
      const first = await post(baseUrl, validPayload, { 'X-Forwarded-For': '203.0.113.10' });
      const second = await post(
        baseUrl,
        { ...validPayload, message: 'Second message' },
        { 'X-Forwarded-For': '203.0.113.10' }
      );
      const third = await post(
        baseUrl,
        { ...validPayload, message: 'Third message' },
        { 'X-Forwarded-For': '203.0.113.10' }
      );

      assert.equal(first.status, 201);
      assert.equal(second.status, 201);
      assert.equal(third.status, 429);
      assert.ok(third.headers.get('retry-after'));
      assert.deepEqual(await third.json(), {
        error: { message: 'Too many enquiry submissions. Please try again later.' },
      });

      const differentIp = await post(
        baseUrl,
        { ...validPayload, message: 'Different IP' },
        { 'X-Forwarded-For': '203.0.113.11' }
      );
      assert.equal(differentIp.status, 201);
    }
  );
});

test('POST /api/enquiries saves the enquiry when SMTP delivery fails', async () => {
  const notificationService = {
    async send() {
      assert.equal(await Enquiry.countDocuments({ email: validPayload.email }), 1);
      throw new Error('smtp down');
    },
  };

  await withApp({ notificationService }, async (baseUrl) => {
    const response = await post(baseUrl, validPayload);
    assert.equal(response.status, 201);

    const body = await response.json();
    const saved = await Enquiry.findById(body.data.id).lean();
    assert.ok(saved);
  });
});

test('POST /api/enquiries works when SMTP is not configured', async () => {
  await withApp({ smtp: null, notificationService: undefined }, async (baseUrl) => {
    const response = await post(baseUrl, validPayload);
    assert.equal(response.status, 201);

    const body = await response.json();
    const saved = await Enquiry.findById(body.data.id).lean();
    assert.ok(saved);
  });
});

test('POST /api/enquiries sanitizes names and normalizes line endings', async () => {
  await withApp({}, async (baseUrl) => {
    const response = await post(baseUrl, {
      ...validPayload,
      name: '  Ada\u0000\nLovelace  ',
      message: 'Line \u0001one\r\n\r\n\r\nLine two',
    });
    assert.equal(response.status, 201);

    const body = await response.json();
    const saved = await Enquiry.findById(body.data.id).lean();
    assert.equal(saved.name, 'Ada Lovelace');
    assert.equal(saved.message, 'Line one\n\nLine two');
  });
});

test('GET /api/enquiries is not implemented', async () => {
  await withApp({}, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/enquiries`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: { message: 'Not found' } });
  });
});
