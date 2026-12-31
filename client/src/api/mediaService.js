const HTTP_URL_PATTERN = /^https?:\/\//i;
const LOCAL_URL_PATTERN = /^\/(?!\/)/;
const ASPECT_RATIO_PATTERN = /^\d+(?:\.\d+)?\s*\/\s*\d+(?:\.\d+)?$/;
const IMAGE_FILENAME_PATTERN = /(?:^|[^\w])[^\s/\\]+\.(?:jpe?g|png|svg|webp|gif)\b/i;

export function getVisibleMediaText(value) {
  if (typeof value !== 'string') return '';
  const text = value.trim();
  return IMAGE_FILENAME_PATTERN.test(text) ? '' : text;
}

function normalizeSource(source) {
  if (typeof source !== 'string') return '';

  const value = source.trim();
  if (LOCAL_URL_PATTERN.test(value)) return value;
  if (!HTTP_URL_PATTERN.test(value)) return '';

  try {
    const url = new URL(value);
    return url.hostname ? url.href : '';
  } catch {
    return '';
  }
}

function normalizeDimension(value) {
  return Number.isInteger(value) && value > 0 ? value : undefined;
}

export function normalizeMediaAsset(source, metadata = {}) {
  const input = typeof source === 'object' && source !== null ? source : {};
  const overrides = Object.fromEntries(
    Object.entries(metadata).filter(([, value]) => value !== undefined)
  );
  const details = { ...input, ...overrides };
  const aspectRatio =
    typeof details.aspectRatio === 'string' && ASPECT_RATIO_PATTERN.test(details.aspectRatio)
      ? details.aspectRatio
      : undefined;

  return {
    src: normalizeSource(typeof source === 'string' ? source : details.src),
    altText: typeof details.altText === 'string' ? details.altText.trim() : '',
    caption: typeof details.caption === 'string' ? details.caption.trim() : '',
    credit: typeof details.credit === 'string' ? details.credit.trim() : '',
    width: normalizeDimension(details.width),
    height: normalizeDimension(details.height),
    aspectRatio,
  };
}

export function getMediaFallbackReason(media, failedSrc = '', decorative = false) {
  if (!media?.src) return 'missing-source';
  if (!decorative && !media.altText) return 'missing-alt';
  if (failedSrc === media.src) return 'load-failed';
  return '';
}
