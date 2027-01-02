import { isIP } from 'node:net';
import proxyaddr from 'proxy-addr';

const DEFAULT_PORT = 4000;
const MONGODB_URI_PATTERN = /^mongodb(?:\+srv)?:\/\/[^/?#\s]+(?:[/?#]|$)/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getServerConfig(env = process.env) {
  const mongodbUri = env.MONGODB_URI?.trim();
  const clientUri = env.CLIENT_URI?.trim();
  const missingVariables = [!mongodbUri && 'MONGODB_URI', !clientUri && 'CLIENT_URI'].filter(
    Boolean
  );

  if (missingVariables.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missingVariables.join(', ')}`);
  }

  if (!MONGODB_URI_PATTERN.test(mongodbUri)) {
    throw new Error('MONGODB_URI must use mongodb:// or mongodb+srv:// with a host');
  }

  let clientOrigin;
  try {
    const parsedClientUri = new URL(clientUri);
    if (
      !['http:', 'https:'].includes(parsedClientUri.protocol) ||
      !parsedClientUri.hostname ||
      parsedClientUri.username ||
      parsedClientUri.password ||
      parsedClientUri.pathname !== '/' ||
      parsedClientUri.search ||
      parsedClientUri.hash
    ) {
      throw new Error();
    }
    clientOrigin = parsedClientUri.origin;
  } catch {
    throw new Error('CLIENT_URI must be an HTTP(S) origin without a path');
  }

  const portValue = env.PORT?.trim() || String(DEFAULT_PORT);
  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return {
    mongodbUri,
    clientUri: clientOrigin,
    port,
    trustProxy: getTrustProxy(env),
  };
}

function optionalString(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  return trimmed || null;
}

function parsePositiveInteger(value, fallback, name) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  const trimmed = String(value).trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new Error(`${name} must be a positive integer`);
  }

  const number = Number(trimmed);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new Error(`${name} must be a positive integer`);
  }

  return number;
}

function parseOptionalBoolean(value, fallback) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  const normalized = String(value).trim().toLowerCase();
  if (['true', '1', 'yes'].includes(normalized)) {
    return true;
  }

  if (['false', '0', 'no'].includes(normalized)) {
    return false;
  }

  throw new Error('SMTP_SECURE must be true or false');
}

export function getTrustProxy(env = process.env) {
  const raw = env.TRUST_PROXY?.trim();
  if (!raw || ['false', '0', 'no'].includes(raw.toLowerCase())) {
    return false;
  }

  if (/^\d+$/.test(raw)) {
    const hops = Number(raw);
    if (hops < 1 || hops > 5) {
      throw new Error('TRUST_PROXY hop count must be between 1 and 5');
    }
    return hops;
  }

  const entries = raw.split(',').map((entry) => entry.trim());

  const isValid =
    entries.length > 0 &&
    entries.every((entry) => {
      const [address, prefix, ...extra] = entry.split('/');
      const ipVersion = isIP(address);
      if (!entry || ipVersion === 0 || extra.length > 0) {
        return false;
      }
      if (prefix === undefined) {
        return true;
      }

      const prefixLength = Number(prefix);
      const maxPrefixLength = ipVersion === 4 ? 32 : 128;
      const minPrefixLength = ipVersion === 4 ? 16 : 48;
      return (
        /^\d+$/.test(prefix) && prefixLength >= minPrefixLength && prefixLength <= maxPrefixLength
      );
    });

  if (!isValid) {
    throw new Error(
      'TRUST_PROXY must be false, a hop count from 1 to 5, or trusted IPs/CIDRs no broader than IPv4 /16 or IPv6 /48'
    );
  }

  try {
    proxyaddr.compile(entries);
  } catch {
    throw new Error(
      'TRUST_PROXY must be false, a hop count from 1 to 5, or trusted IPs/CIDRs no broader than IPv4 /16 or IPv6 /48'
    );
  }
  return entries;
}

export function getEnquiryConfig(env = process.env) {
  const notificationEmail = optionalString(env.ENQUIRY_NOTIFICATION_EMAIL);
  const fromEmail = optionalString(env.ENQUIRY_FROM_EMAIL) || notificationEmail;

  if (notificationEmail && !EMAIL_PATTERN.test(notificationEmail)) {
    throw new Error('ENQUIRY_NOTIFICATION_EMAIL must be a valid email address');
  }

  if (fromEmail && !EMAIL_PATTERN.test(fromEmail)) {
    throw new Error('ENQUIRY_FROM_EMAIL must be a valid email address');
  }

  const smtpHost = optionalString(env.SMTP_HOST);
  let smtpPort = null;
  let smtpSecure = false;

  if (smtpHost) {
    smtpPort = parsePositiveInteger(env.SMTP_PORT, 587, 'SMTP_PORT');
    smtpSecure = parseOptionalBoolean(env.SMTP_SECURE, smtpPort === 465);
  }

  const smtpUser = optionalString(env.SMTP_USER);
  const smtpPass = optionalString(env.SMTP_PASS);
  const smtpConfigured = Boolean(smtpHost && smtpPort && notificationEmail && fromEmail);

  return {
    notificationEmail,
    fromEmail,
    smtp: smtpConfigured
      ? {
          host: smtpHost,
          port: smtpPort,
          secure: smtpSecure,
          user: smtpUser,
          pass: smtpPass,
        }
      : null,
    rateLimit: {
      max: parsePositiveInteger(env.ENQUIRY_RATE_LIMIT_MAX, 5, 'ENQUIRY_RATE_LIMIT_MAX'),
      windowMs: parsePositiveInteger(
        env.ENQUIRY_RATE_LIMIT_WINDOW_MS,
        15 * 60 * 1000,
        'ENQUIRY_RATE_LIMIT_WINDOW_MS'
      ),
    },
    duplicateWindowMinutes: parsePositiveInteger(
      env.ENQUIRY_DUPLICATE_WINDOW_MINUTES,
      10,
      'ENQUIRY_DUPLICATE_WINDOW_MINUTES'
    ),
  };
}
