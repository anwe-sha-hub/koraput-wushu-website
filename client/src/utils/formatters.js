export function formatDisplayDate(value) {
  if (!value) return 'To be confirmed';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'To be confirmed';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatDateRange(startDate, endDate) {
  const formattedStart = formatDisplayDate(startDate);
  if (formattedStart === 'To be confirmed') return 'To be confirmed';
  if (!endDate) return formattedStart;

  const formattedEnd = formatDisplayDate(endDate);
  if (formattedEnd === 'To be confirmed' || formattedEnd === formattedStart) {
    return formattedStart;
  }
  return `${formattedStart} – ${formattedEnd}`;
}

export function formatDateTime(value) {
  if (!value || typeof value !== 'string') return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';

  const hasTimeComponent = /T\d{2}:\d{2}/.test(value) || /\d{1,2}:\d{2}/.test(value);
  if (!hasTimeComponent) {
    return formatDisplayDate(value);
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsed);
}

export function isSafeHttpUrl(url) {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
