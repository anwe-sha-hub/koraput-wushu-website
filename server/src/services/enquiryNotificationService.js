import nodemailer from 'nodemailer';

const EMAIL_TIMEOUT_MS = 10000;

export function createSmtpTransport(config) {
  if (!config?.smtp) {
    return null;
  }

  const options = {
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
  };

  if (config.smtp.user && config.smtp.pass) {
    options.auth = {
      user: config.smtp.user,
      pass: config.smtp.pass,
    };
  }

  return nodemailer.createTransport(options);
}

function formatEnquiryEmail(enquiry) {
  return [
    `A new visitor enquiry was submitted for the Koraput District Wushu Association website.`,
    '',
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    `Phone: ${enquiry.phone || 'Not provided'}`,
    `Subject: ${enquiry.subject || 'Not provided'}`,
    `Submitted: ${enquiry.submittedAt || new Date().toISOString()}`,
    '',
    'Message:',
    enquiry.message,
  ].join('\n');
}

export function createEnquiryNotificationService({ config, transport } = {}) {
  const resolvedConfig = config ?? {};
  const smtpTransport = transport === undefined ? createSmtpTransport(resolvedConfig) : transport;
  const enabled = Boolean(resolvedConfig.smtp && smtpTransport);

  return {
    enabled,
    async send(enquiry) {
      if (!resolvedConfig.smtp || !smtpTransport) {
        console.warn(
          '[enquiries] SMTP notification is not configured; enquiry saved without email.'
        );
        return { delivered: false, skipped: true, reason: 'not_configured' };
      }

      const submittedAt = enquiry.submittedAt || enquiry.createdAt || new Date().toISOString();
      const mail = {
        from: resolvedConfig.fromEmail,
        to: resolvedConfig.notificationEmail,
        replyTo: enquiry.email,
        subject: `New enquiry: ${enquiry.subject || 'General'}`,
        text: formatEnquiryEmail({ ...enquiry, submittedAt }),
      };

      let timer;
      const timeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Email delivery timed out')), EMAIL_TIMEOUT_MS);
        if (typeof timer.unref === 'function') {
          timer.unref();
        }
      });

      try {
        await Promise.race([smtpTransport.sendMail(mail), timeoutPromise]);
        return { delivered: true, skipped: false };
      } catch {
        console.warn('[enquiries] SMTP notification could not be delivered; enquiry saved.');
        return { delivered: false, skipped: false, reason: 'delivery_failed' };
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
