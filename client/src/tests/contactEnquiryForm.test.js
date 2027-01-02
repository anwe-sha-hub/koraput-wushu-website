import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONTACT_ENQUIRY_LIMITS,
  validateContactEnquiry,
  validateContactEnquiryField,
  createSubmissionGate,
  submitContactEnquiry,
} from '../utils/contactEnquiryForm.js';

test('contact enquiry validation requires name, email, message and consent', () => {
  const result = validateContactEnquiry({ name: '', email: '', message: '', consent: false });

  assert.equal(result.values, null);
  assert.equal(result.errors.name, 'Enter your name.');
  assert.equal(result.errors.email, 'Enter your email address.');
  assert.equal(result.errors.message, 'Enter your message.');
  assert.equal(result.errors.consent, 'You must consent to being contacted.');
});

test('contact enquiry validation rejects invalid email and overlong fields', () => {
  const result = validateContactEnquiry({
    name: 'A'.repeat(CONTACT_ENQUIRY_LIMITS.name + 1),
    email: 'not-an-email',
    phone: '1'.repeat(CONTACT_ENQUIRY_LIMITS.phone + 1),
    subject: 'S'.repeat(CONTACT_ENQUIRY_LIMITS.subject + 1),
    message: 'M'.repeat(CONTACT_ENQUIRY_LIMITS.message + 1),
    consent: true,
  });

  assert.ok(result.errors.name);
  assert.equal(result.errors.email, 'Enter a valid email address.');
  assert.ok(result.errors.phone);
  assert.ok(result.errors.subject);
  assert.ok(result.errors.message);
});

test('contact enquiry validation normalizes optional fields and trims values', () => {
  const result = validateContactEnquiry({
    name: '  Ada Lovelace  ',
    email: '  ADA@Example.com  ',
    phone: '  +91 99999 99999  ',
    subject: '  General  ',
    message: '  Hello  ',
    consent: true,
  });

  assert.deepEqual(result.errors, {});
  assert.equal(result.values.name, 'Ada Lovelace');
  assert.equal(result.values.email, 'ada@example.com');
  assert.equal(result.values.phone, '+91 99999 99999');
  assert.equal(result.values.subject, 'General');
  assert.equal(result.values.message, 'Hello');
  assert.equal(result.values.consent, true);
});

test('contact enquiry validation removes control characters without losing line breaks', () => {
  const result = validateContactEnquiry({
    name: 'Ada\u0000 Lovelace',
    email: 'ada@example.com',
    phone: '+91\u0007 99999',
    message: 'Line\u0001 one\nLine two',
    consent: true,
  });

  assert.equal(result.values.name, 'Ada Lovelace');
  assert.equal(result.values.phone, '+91 99999');
  assert.equal(result.values.message, 'Line one\nLine two');
});

test('contact enquiry field validation reports only the requested field', () => {
  const errors = validateContactEnquiryField(
    { name: '', email: 'valid@example.com', message: 'Hello', consent: true },
    'name'
  );

  assert.deepEqual(errors, { name: 'Enter your name.' });
});

test('submission gate prevents duplicate submissions while in flight', () => {
  const gate = createSubmissionGate();

  assert.equal(gate.tryAcquire(), true);
  assert.equal(gate.inFlight, true);
  assert.equal(gate.tryAcquire(), false);
  gate.release();
  assert.equal(gate.inFlight, false);
  assert.equal(gate.tryAcquire(), true);
});

test('demo submission does not call the production API', async () => {
  let called = false;
  const result = await submitContactEnquiry({
    payload: { name: 'Ada', email: 'ada@example.com', message: 'Hello', consent: true },
    demoMode: true,
    apiSubmit: async () => {
      called = true;
      return { message: 'Should not be called' };
    },
    delayMs: 0,
  });

  assert.equal(called, false);
  assert.equal(result.ok, true);
  assert.equal(result.demo, true);
  assert.match(result.message, /Demo submission successful/);
});

test('production submission maps API success, errors and network failures', async () => {
  const success = await submitContactEnquiry({
    payload: { name: 'Ada', email: 'ada@example.com', message: 'Hello', consent: true },
    demoMode: false,
    apiSubmit: async () => ({ message: 'Enquiry submitted successfully.' }),
    delayMs: 0,
  });
  assert.equal(success.ok, true);
  assert.equal(success.demo, false);
  assert.equal(success.message, 'Enquiry submitted successfully.');

  const duplicate = await submitContactEnquiry({
    payload: { name: 'Ada', email: 'ada@example.com', message: 'Hello', consent: true },
    demoMode: false,
    apiSubmit: async () => {
      const error = new Error('duplicate');
      error.status = 409;
      throw error;
    },
    delayMs: 0,
  });
  assert.equal(duplicate.ok, false);
  assert.equal(
    duplicate.message,
    'This enquiry appears to have been submitted recently. If this was not you, please try again in a few minutes.'
  );

  const network = await submitContactEnquiry({
    payload: { name: 'Ada', email: 'ada@example.com', message: 'Hello', consent: true },
    demoMode: false,
    apiSubmit: async () => {
      const error = new Error('network');
      error.status = 0;
      throw error;
    },
    delayMs: 0,
  });
  assert.equal(network.ok, false);
  assert.equal(
    network.message,
    'Unable to reach the server. Please check your connection and try again.'
  );

  const fieldErrors = { email: 'Enter a valid email address.' };
  const invalid = await submitContactEnquiry({
    payload: { name: 'Ada', email: 'ada@example.com', message: 'Hello', consent: true },
    demoMode: false,
    apiSubmit: async () => {
      const error = new Error('invalid');
      error.status = 400;
      error.fieldErrors = fieldErrors;
      throw error;
    },
    delayMs: 0,
  });
  assert.equal(invalid.ok, false);
  assert.deepEqual(invalid.fieldErrors, fieldErrors);
});
