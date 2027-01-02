import { ENQUIRY_LIMITS, normalizeEnquiryText } from '../models/Enquiry.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeSingleLine(value) {
  return normalizeEnquiryText(value, { singleLine: true });
}

function readString(value) {
  return typeof value === 'string' ? value : null;
}

function addError(errors, field, message) {
  if (!errors[field]) {
    errors[field] = message;
  }
}

export function validateEnquiryBody(body) {
  const errors = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      errors: { body: 'Request body must be a JSON object.' },
      value: null,
    };
  }

  const rawName = readString(body.name);
  const rawEmail = readString(body.email);
  const rawPhone = body.phone === undefined || body.phone === null ? '' : body.phone;
  const rawSubject = body.subject === undefined || body.subject === null ? '' : body.subject;
  const rawMessage = readString(body.message);

  if (body.name === undefined || body.name === null || rawName === null) {
    addError(errors, 'name', 'Name is required.');
  } else {
    const name = normalizeSingleLine(rawName);
    if (!name) {
      addError(errors, 'name', 'Name is required.');
    } else if (name.length > ENQUIRY_LIMITS.name) {
      addError(errors, 'name', `Name must be ${ENQUIRY_LIMITS.name} characters or fewer.`);
    }
  }

  if (body.email === undefined || body.email === null || rawEmail === null) {
    addError(errors, 'email', 'Email is required.');
  } else {
    const email = normalizeSingleLine(rawEmail).toLowerCase();
    if (!email) {
      addError(errors, 'email', 'Email is required.');
    } else if (email.length > ENQUIRY_LIMITS.email) {
      addError(errors, 'email', `Email must be ${ENQUIRY_LIMITS.email} characters or fewer.`);
    } else if (!EMAIL_PATTERN.test(email)) {
      addError(errors, 'email', 'Enter a valid email address.');
    }
  }

  let phone = '';
  if (rawPhone !== '' && typeof rawPhone !== 'string') {
    addError(errors, 'phone', 'Phone must be text.');
  } else if (typeof rawPhone === 'string') {
    phone = normalizeSingleLine(rawPhone);
    if (phone.length > ENQUIRY_LIMITS.phone) {
      addError(errors, 'phone', `Phone must be ${ENQUIRY_LIMITS.phone} characters or fewer.`);
    }
  }

  let subject = '';
  if (rawSubject !== '' && typeof rawSubject !== 'string') {
    addError(errors, 'subject', 'Subject must be text.');
  } else if (typeof rawSubject === 'string') {
    subject = normalizeSingleLine(rawSubject);
    if (subject.length > ENQUIRY_LIMITS.subject) {
      addError(errors, 'subject', `Subject must be ${ENQUIRY_LIMITS.subject} characters or fewer.`);
    }
  }

  if (body.message === undefined || body.message === null || rawMessage === null) {
    addError(errors, 'message', 'Message is required.');
  } else {
    const message = normalizeEnquiryText(rawMessage);
    if (!message) {
      addError(errors, 'message', 'Message is required.');
    } else if (message.length > ENQUIRY_LIMITS.message) {
      addError(errors, 'message', `Message must be ${ENQUIRY_LIMITS.message} characters or fewer.`);
    }
  }

  if (typeof body.consent !== 'boolean') {
    addError(errors, 'consent', 'Consent is required.');
  } else if (body.consent !== true) {
    addError(errors, 'consent', 'Consent is required.');
  }

  if (Object.keys(errors).length > 0) {
    return { errors, value: null };
  }

  const name = normalizeSingleLine(rawName);
  const email = normalizeSingleLine(rawEmail).toLowerCase();
  const message = normalizeEnquiryText(rawMessage);

  return {
    errors: null,
    value: {
      name,
      email,
      phone: phone || null,
      subject: subject || null,
      message,
      consent: true,
    },
  };
}
