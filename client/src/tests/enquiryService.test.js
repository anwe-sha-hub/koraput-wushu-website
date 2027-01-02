import assert from 'node:assert/strict';
import test from 'node:test';
import { EnquiryApiError, postEnquiry } from '../api/enquiryService.js';

const originalFetch = globalThis.fetch;
const originalDemoMode = process.env.VITE_DEMO_DATA;

test.after(() => {
  globalThis.fetch = originalFetch;
  if (originalDemoMode === undefined) {
    delete process.env.VITE_DEMO_DATA;
  } else {
    process.env.VITE_DEMO_DATA = originalDemoMode;
  }
});

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

test('postEnquiry sends JSON to /api/enquiries and returns the created enquiry', async () => {
  const payload = { name: 'Ada', email: 'ada@example.com', message: 'Hello', consent: true };
  delete process.env.VITE_DEMO_DATA;
  globalThis.fetch = async (input, init) => {
    assert.equal(String(input), '/api/enquiries');
    assert.equal(init.method, 'POST');
    assert.equal(init.headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(init.body), payload);
    return jsonResponse(
      { data: { id: 'ENQ-1', message: 'Enquiry submitted successfully.' }, meta: {} },
      201
    );
  };

  const result = await postEnquiry(payload);
  assert.equal(result.id, 'ENQ-1');
});

test('postEnquiry maps API errors and field errors', async () => {
  globalThis.fetch = async () =>
    jsonResponse(
      {
        error: {
          message: 'Please check the form and try again.',
          fieldErrors: { email: 'Enter a valid email address.' },
        },
      },
      400
    );

  await assert.rejects(
    () => postEnquiry({ name: 'Ada', email: 'bad', message: 'Hello', consent: true }),
    (error) => {
      assert.ok(error instanceof EnquiryApiError);
      assert.equal(error.status, 400);
      assert.equal(error.fieldErrors.email, 'Enter a valid email address.');
      return true;
    }
  );
});

test('postEnquiry handles network failures', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('network');
  };

  await assert.rejects(
    () => postEnquiry({ name: 'Ada', email: 'ada@example.com', message: 'Hello', consent: true }),
    (error) => {
      assert.ok(error instanceof EnquiryApiError);
      assert.equal(error.status, 0);
      return true;
    }
  );
});
