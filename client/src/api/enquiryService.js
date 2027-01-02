import { isDemoModeEnabled } from './demo/index.js';

function readEnv(name) {
  if (typeof import.meta.env === 'object' && import.meta.env !== null) {
    return import.meta.env[name];
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env[name];
  }
  return undefined;
}

const API_BASE_URL = String(readEnv('VITE_API_BASE_URL') || '').replace(/\/+$/, '');

export class EnquiryApiError extends Error {
  constructor(message, { status = 0, fieldErrors } = {}) {
    super(message);
    this.name = 'EnquiryApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function postEnquiry(payload) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/enquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new EnquiryApiError(
      'Unable to reach the server. Please check your connection and try again.',
      {
        status: 0,
      }
    );
  }

  let responseBody = null;
  try {
    responseBody = await response.json();
  } catch {
    if (!response.ok) {
      throw new EnquiryApiError('Unable to submit your enquiry. Please try again.', {
        status: response.status,
      });
    }
    throw new EnquiryApiError('Unable to read the server response.', {
      status: response.status,
    });
  }

  if (!response.ok) {
    const fieldErrors =
      responseBody?.error?.fieldErrors && typeof responseBody.error.fieldErrors === 'object'
        ? responseBody.error.fieldErrors
        : undefined;
    throw new EnquiryApiError(
      responseBody?.error?.message || 'Unable to submit your enquiry. Please try again.',
      { status: response.status, fieldErrors }
    );
  }

  return responseBody?.data ?? null;
}

export async function submitEnquiry(payload) {
  if (isDemoModeEnabled()) {
    await new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
    return { id: 'DEMO-ENQUIRY', message: 'Demo submission successful.', demo: true };
  }

  return postEnquiry(payload);
}
