import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createEnquiryNotificationService,
  createSmtpTransport,
} from '../src/services/enquiryNotificationService.js';

test('notification service sends an email when SMTP is configured', async () => {
  const sent = [];
  const service = createEnquiryNotificationService({
    config: {
      smtp: {
        host: 'smtp.example.test',
        port: 587,
        secure: false,
        user: 'user',
        pass: 'pass',
      },
      notificationEmail: 'notify@example.test',
      fromEmail: 'from@example.test',
    },
    transport: {
      sendMail: async (mail) => {
        sent.push(mail);
        return { messageId: 'test-message' };
      },
    },
  });

  assert.equal(service.enabled, true);
  const result = await service.send({
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: null,
    subject: 'General',
    message: 'Hello from Koraput',
    submittedAt: '2027-01-01T00:00:00.000Z',
  });

  assert.equal(result.delivered, true);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'notify@example.test');
  assert.equal(sent[0].from, 'from@example.test');
  assert.equal(sent[0].replyTo, 'ada@example.com');
  assert.match(sent[0].subject, /New enquiry: General/);
  assert.match(sent[0].text, /Hello from Koraput/);
});

test('notification service skips email when SMTP is not configured', async () => {
  const service = createEnquiryNotificationService({
    config: {
      smtp: null,
      notificationEmail: null,
      fromEmail: null,
    },
  });

  assert.equal(service.enabled, false);
  const result = await service.send({
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    message: 'Hello from Koraput',
  });

  assert.equal(result.delivered, false);
  assert.equal(result.skipped, true);
  assert.equal(result.reason, 'not_configured');
});

test('notification service returns failure without throwing when delivery fails', async () => {
  const service = createEnquiryNotificationService({
    config: {
      smtp: {
        host: 'smtp.example.test',
        port: 587,
        secure: false,
      },
      notificationEmail: 'notify@example.test',
      fromEmail: 'from@example.test',
    },
    transport: {
      sendMail: async () => {
        throw new Error('smtp down');
      },
    },
  });

  const result = await service.send({
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    message: 'Hello from Koraput',
  });

  assert.equal(result.delivered, false);
  assert.equal(result.reason, 'delivery_failed');
});

test('createSmtpTransport returns a Nodemailer transporter for a complete config', () => {
  const transport = createSmtpTransport({
    smtp: {
      host: 'smtp.example.test',
      port: 2525,
      secure: false,
    },
  });

  assert.equal(typeof transport?.sendMail, 'function');
});
