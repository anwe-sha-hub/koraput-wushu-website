import { createHash } from 'node:crypto';
import Enquiry, { createEnquiryDedupeKey } from '../models/Enquiry.js';
import { validateEnquiryBody } from '../validators/enquiryValidator.js';

export class EnquiryValidationError extends Error {
  constructor(fieldErrors) {
    super('Please check the form and try again.');
    this.name = 'EnquiryValidationError';
    this.status = 400;
    this.fieldErrors = fieldErrors;
  }
}

export class DuplicateEnquiryError extends Error {
  constructor() {
    super('This enquiry appears to have been submitted recently.');
    this.name = 'DuplicateEnquiryError';
    this.status = 409;
  }
}

async function archiveExpiredDuplicate(dedupeKey, olderThan) {
  const expiredEnquiry = await Enquiry.findOne({
    dedupeKey,
    createdAt: { $lte: olderThan },
  })
    .select('_id')
    .lean();

  if (!expiredEnquiry) {
    return;
  }

  const archivedKey = createHash('sha256')
    .update(`${dedupeKey}\u0000${expiredEnquiry._id}`)
    .digest('hex');

  await Enquiry.updateOne(
    {
      _id: expiredEnquiry._id,
      dedupeKey,
      createdAt: { $lte: olderThan },
    },
    { $set: { dedupeKey: archivedKey } }
  );
}

export async function createEnquiry({ payload, notificationService, duplicateWindowMinutes = 10 }) {
  const validation = validateEnquiryBody(payload);
  if (validation.errors) {
    throw new EnquiryValidationError(validation.errors);
  }

  const value = validation.value;
  const windowMs = duplicateWindowMinutes * 60 * 1000;
  const now = new Date(Date.now());
  const dedupeKey = createEnquiryDedupeKey(value);
  const enquiry = new Enquiry({ ...value, dedupeKey });

  await archiveExpiredDuplicate(dedupeKey, new Date(now.getTime() - windowMs));

  try {
    await enquiry.save();
  } catch (error) {
    if (error?.code === 11000) {
      throw new DuplicateEnquiryError();
    }
    throw error;
  }

  let notificationResult = { delivered: false, skipped: true };
  try {
    notificationResult = await notificationService.send(enquiry.toObject());
  } catch {
    notificationResult = { delivered: false, skipped: false, reason: 'unexpected' };
    console.warn('[enquiries] SMTP notification could not be delivered; enquiry saved.');
  }

  return {
    id: String(enquiry._id),
    message: 'Enquiry submitted successfully.',
    submittedAt: enquiry.createdAt?.toISOString?.() || new Date().toISOString(),
    notificationDelivered: notificationResult.delivered === true,
  };
}
