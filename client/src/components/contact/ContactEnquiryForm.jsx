import { useRef, useState } from 'react';
import { isDemoModeEnabled } from '../../api/demo/index.js';
import { submitEnquiry } from '../../api/enquiryService.js';
import { Button } from '../common/Button.jsx';
import {
  createSubmissionGate,
  validateContactEnquiry,
  validateContactEnquiryField,
  submitContactEnquiry,
} from '../../utils/contactEnquiryForm.js';

const emptyValues = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  consent: false,
};

export function ContactEnquiryForm({ demoMode = isDemoModeEnabled() }) {
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(null);
  const gate = useRef(createSubmissionGate());

  function handleChange(field, value) {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (touched[field] || errors[field]) {
      const fieldErrors = validateContactEnquiryField(nextValues, field);
      setErrors((current) => {
        const next = { ...current };
        if (fieldErrors[field]) {
          next[field] = fieldErrors[field];
        } else {
          delete next[field];
        }
        return next;
      });
    }
  }

  function handleBlur(field) {
    setTouched((current) => ({ ...current, [field]: true }));
    const fieldErrors = validateContactEnquiryField(values, field);
    setErrors((current) => ({ ...current, ...fieldErrors }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting || !gate.current.tryAcquire()) {
      return;
    }

    const result = validateContactEnquiry(values);
    if (Object.keys(result.errors).length > 0) {
      setErrors(result.errors);
      setTouched({
        name: true,
        email: true,
        phone: true,
        subject: true,
        message: true,
        consent: true,
      });
      gate.current.release();
      return;
    }

    setErrors({});
    setFormError('');
    setSubmitting(true);

    let submission;
    try {
      submission = await submitContactEnquiry({
        payload: result.values,
        demoMode,
        apiSubmit: submitEnquiry,
      });
    } finally {
      gate.current.release();
      setSubmitting(false);
    }

    if (submission.ok) {
      setStatus('success');
      setSuccess({ demo: submission.demo, message: submission.message });
      setValues(emptyValues);
      setErrors({});
      setTouched({});
      setFormError('');
      return;
    }

    setStatus('error');
    setFormError(submission.message);
    setErrors(submission.fieldErrors || {});
  }

  if (status === 'success') {
    return (
      <div className="space-y-5 px-6 py-6 md:px-8 md:py-8">
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-petrol-teal/30 bg-petrol-teal/5 px-5 py-5 dark:border-turmeric-yellow/30 dark:bg-dark-background/40"
        >
          <p className="text-xs font-semibold tracking-widest text-petrol-teal uppercase dark:text-turmeric-yellow">
            {success?.demo ? 'Demo submission complete' : 'Enquiry received'}
          </p>
          <h3 className="mt-2 font-display text-xl text-on-surface">
            {success?.demo ? 'Simulated submission successful' : 'Thank you for contacting us'}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-on-surface-muted">{success?.message}</p>
          {success?.demo && (
            <p className="mt-3 text-sm font-semibold text-terracotta-deep dark:text-terracotta">
              Demo mode is enabled. This was a simulated enquiry and no data was sent to the
              association.
            </p>
          )}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            setStatus('idle');
            setSuccess(null);
            setFormError('');
          }}
        >
          Send another enquiry
        </Button>
      </div>
    );
  }

  const inputClass = (field) =>
    `w-full rounded-xl border bg-surface px-4 py-3 text-sm font-normal text-on-surface placeholder:text-on-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow disabled:cursor-not-allowed disabled:opacity-60 ${
      errors[field] ? 'border-terracotta' : 'border-border-subtle'
    }`;

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5 px-6 py-6 md:px-8 md:py-8">
      {demoMode && (
        <div className="rounded-xl border border-terracotta/30 bg-terracotta/5 px-4 py-3 text-sm text-on-surface-muted">
          <span className="font-semibold text-terracotta-deep dark:text-terracotta">
            Demo mode:
          </span>{' '}
          submissions are simulated locally and are not sent to the association.
        </div>
      )}

      {status === 'error' && formError && (
        <div
          role="alert"
          className="rounded-xl border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-sm text-terracotta-deep dark:text-terracotta"
        >
          {formError}
          {Object.keys(errors).length > 0 && (
            <span className="block mt-1">Please correct the highlighted fields.</span>
          )}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
          Name <span aria-hidden="true">*</span>
          <input
            id="enquiry-name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(event) => handleChange('name', event.target.value)}
            onBlur={() => handleBlur('name')}
            disabled={submitting}
            aria-required="true"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'enquiry-name-error' : undefined}
            className={inputClass('name')}
            placeholder="Your name"
          />
          {errors.name && (
            <span
              id="enquiry-name-error"
              className="text-xs font-medium text-terracotta-deep dark:text-terracotta"
            >
              {errors.name}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
          Email <span aria-hidden="true">*</span>
          <input
            id="enquiry-email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => handleChange('email', event.target.value)}
            onBlur={() => handleBlur('email')}
            disabled={submitting}
            aria-required="true"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'enquiry-email-error' : undefined}
            className={inputClass('email')}
            placeholder="Email address"
          />
          {errors.email && (
            <span
              id="enquiry-email-error"
              className="text-xs font-medium text-terracotta-deep dark:text-terracotta"
            >
              {errors.email}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
          Phone <span className="font-normal text-on-surface-muted">(optional)</span>
          <input
            id="enquiry-phone"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(event) => handleChange('phone', event.target.value)}
            onBlur={() => handleBlur('phone')}
            disabled={submitting}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'enquiry-phone-error' : undefined}
            className={inputClass('phone')}
            placeholder="Phone number"
          />
          {errors.phone && (
            <span
              id="enquiry-phone-error"
              className="text-xs font-medium text-terracotta-deep dark:text-terracotta"
            >
              {errors.phone}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
          Subject <span className="font-normal text-on-surface-muted">(optional)</span>
          <input
            id="enquiry-subject"
            type="text"
            value={values.subject}
            onChange={(event) => handleChange('subject', event.target.value)}
            onBlur={() => handleBlur('subject')}
            disabled={submitting}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? 'enquiry-subject-error' : undefined}
            className={inputClass('subject')}
            placeholder="How can we help?"
          />
          {errors.subject && (
            <span
              id="enquiry-subject-error"
              className="text-xs font-medium text-terracotta-deep dark:text-terracotta"
            >
              {errors.subject}
            </span>
          )}
        </label>
      </div>

      <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
        Message <span aria-hidden="true">*</span>
        <textarea
          id="enquiry-message"
          rows="5"
          value={values.message}
          onChange={(event) => handleChange('message', event.target.value)}
          onBlur={() => handleBlur('message')}
          disabled={submitting}
          aria-required="true"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'enquiry-message-error' : undefined}
          className={inputClass('message')}
          placeholder="Write your enquiry"
        />
        {errors.message && (
          <span
            id="enquiry-message-error"
            className="text-xs font-medium text-terracotta-deep dark:text-terracotta"
          >
            {errors.message}
          </span>
        )}
      </label>

      <label className="flex items-start gap-3 text-sm leading-relaxed text-on-surface-muted">
        <input
          id="enquiry-consent"
          type="checkbox"
          checked={values.consent}
          onChange={(event) => handleChange('consent', event.target.checked)}
          onBlur={() => handleBlur('consent')}
          disabled={submitting}
          aria-required="true"
          aria-invalid={Boolean(errors.consent)}
          aria-describedby={errors.consent ? 'enquiry-consent-error' : undefined}
          className="mt-1 h-4 w-4 rounded border-border-subtle text-petrol-teal disabled:cursor-not-allowed"
        />
        <span>
          I consent to being contacted about this enquiry. <span aria-hidden="true">*</span>
        </span>
      </label>
      {errors.consent && (
        <span
          id="enquiry-consent-error"
          className="text-xs font-medium text-terracotta-deep dark:text-terracotta"
        >
          {errors.consent}
        </span>
      )}

      <div className="flex flex-col items-start gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-on-surface-muted">
          Required fields are marked with an asterisk.
        </p>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={submitting}
          aria-busy={submitting}
          className="w-full sm:w-auto"
        >
          {submitting ? 'Submitting...' : 'Submit Enquiry'}
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {submitting ? 'hourglass_top' : 'send'}
          </span>
        </Button>
      </div>
    </form>
  );
}
