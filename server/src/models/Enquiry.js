import { Schema, model } from 'mongoose';
import { createHash } from 'node:crypto';

const NAME_MAX = 100;
const EMAIL_MAX = 254;
const PHONE_MAX = 30;
const SUBJECT_MAX = 150;
const MESSAGE_MAX = 5000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const enquirySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: NAME_MAX,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: EMAIL_MAX,
      match: EMAIL_PATTERN,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: PHONE_MAX,
    },
    subject: {
      type: String,
      trim: true,
      maxlength: SUBJECT_MAX,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: MESSAGE_MAX,
    },
    consent: {
      type: Boolean,
      required: true,
      validate: {
        validator: (value) => value === true,
        message: 'Consent must be true',
      },
    },
    dedupeKey: {
      type: String,
      required: true,
      maxlength: 64,
    },
  },
  { timestamps: true }
);

enquirySchema.index({ dedupeKey: 1 }, { unique: true });

export function normalizeEnquiryText(value, { singleLine = false } = {}) {
  const text = String(value ?? '');
  const withLineEndings = text.replace(/\r\n?/g, '\n');
  const withoutControls = removeControlCharacters(withLineEndings);
  if (singleLine) {
    return withoutControls.replace(/\s+/g, ' ').trim();
  }
  return withoutControls
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function removeControlCharacters(value) {
  let sanitized = '';
  for (const character of value) {
    const codePoint = character.codePointAt(0);
    if (codePoint <= 8 || (codePoint >= 11 && codePoint <= 31) || codePoint === 127) {
      continue;
    }
    sanitized += character;
  }
  return sanitized;
}

export function createEnquiryDedupeKey(enquiry) {
  const email = String(enquiry.email ?? '')
    .trim()
    .toLowerCase();
  const subject = normalizeEnquiryText(enquiry.subject ?? 'general', {
    singleLine: true,
  }).toLowerCase();
  const message = normalizeEnquiryText(enquiry.message ?? '', { singleLine: true }).toLowerCase();
  return createHash('sha256').update(`${email}\u0000${subject}\u0000${message}`).digest('hex');
}

export const ENQUIRY_LIMITS = {
  name: NAME_MAX,
  email: EMAIL_MAX,
  phone: PHONE_MAX,
  subject: SUBJECT_MAX,
  message: MESSAGE_MAX,
};

export default model('Enquiry', enquirySchema);
