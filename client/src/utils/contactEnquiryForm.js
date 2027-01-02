export const CONTACT_ENQUIRY_LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  subject: 150,
  message: 5000,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function cleanSingleLine(value) {
  return removeControlCharacters(String(value ?? '').replace(/\r\n?/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanEmail(value) {
  return cleanSingleLine(value).toLowerCase();
}

function cleanPhone(value) {
  return removeControlCharacters(String(value ?? '')).trim();
}

function cleanMessage(value) {
  return removeControlCharacters(String(value ?? '').replace(/\r\n?/g, '\n')).trim();
}

export function validateContactEnquiry(values = {}) {
  const errors = {};
  const name = cleanSingleLine(values.name);
  const email = cleanEmail(values.email);
  const phone = cleanPhone(values.phone);
  const subject = cleanSingleLine(values.subject);
  const message = cleanMessage(values.message);

  if (!name) {
    errors.name = 'Enter your name.';
  } else if (name.length > CONTACT_ENQUIRY_LIMITS.name) {
    errors.name = `Keep your name to ${CONTACT_ENQUIRY_LIMITS.name} characters or fewer.`;
  }

  if (!email) {
    errors.email = 'Enter your email address.';
  } else if (email.length > CONTACT_ENQUIRY_LIMITS.email) {
    errors.email = `Keep your email to ${CONTACT_ENQUIRY_LIMITS.email} characters or fewer.`;
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (phone && phone.length > CONTACT_ENQUIRY_LIMITS.phone) {
    errors.phone = `Keep your phone number to ${CONTACT_ENQUIRY_LIMITS.phone} characters or fewer.`;
  }

  if (subject.length > CONTACT_ENQUIRY_LIMITS.subject) {
    errors.subject = `Keep your subject to ${CONTACT_ENQUIRY_LIMITS.subject} characters or fewer.`;
  }

  if (!message) {
    errors.message = 'Enter your message.';
  } else if (message.length > CONTACT_ENQUIRY_LIMITS.message) {
    errors.message = `Keep your message to ${CONTACT_ENQUIRY_LIMITS.message} characters or fewer.`;
  }

  if (values.consent !== true) {
    errors.consent = 'You must consent to being contacted.';
  }

  if (Object.keys(errors).length > 0) {
    return { errors, values: null };
  }

  return {
    errors,
    values: {
      name,
      email,
      phone: phone || null,
      subject: subject || null,
      message,
      consent: true,
    },
  };
}

export function validateContactEnquiryField(values, field) {
  const result = validateContactEnquiry(values);
  if (result.errors[field]) {
    return { [field]: result.errors[field] };
  }
  return {};
}

export function createSubmissionGate() {
  let inFlight = false;
  return {
    tryAcquire() {
      if (inFlight) return false;
      inFlight = true;
      return true;
    },
    release() {
      inFlight = false;
    },
    get inFlight() {
      return inFlight;
    },
  };
}

function getSubmissionErrorMessage(
  error,
  fallback = 'Unable to submit your enquiry. Please try again.'
) {
  if (!error) return fallback;
  if (error.status === 0) {
    return 'Unable to reach the server. Please check your connection and try again.';
  }
  if (error.status === 409) {
    return 'This enquiry appears to have been submitted recently. If this was not you, please try again in a few minutes.';
  }
  if (error.status === 429) {
    return 'Too many submissions. Please wait a moment and try again.';
  }
  return error.message || fallback;
}

export async function submitContactEnquiry({ payload, demoMode, apiSubmit, delayMs = 500 }) {
  if (demoMode === true) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return {
      ok: true,
      demo: true,
      message: 'Demo submission successful. This was a simulated enquiry and no data was sent.',
      fieldErrors: undefined,
    };
  }

  try {
    const result = await apiSubmit(payload);
    return {
      ok: true,
      demo: false,
      message: result?.message || 'Enquiry submitted successfully.',
      fieldErrors: undefined,
    };
  } catch (error) {
    return {
      ok: false,
      demo: false,
      message: getSubmissionErrorMessage(error),
      fieldErrors: error?.fieldErrors,
    };
  }
}
