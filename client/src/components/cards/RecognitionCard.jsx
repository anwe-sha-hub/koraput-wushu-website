import { formatDisplayDate } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';

export function RecognitionCard({ recognition }) {
  const {
    recordType,
    title,
    issuingOrganisation,
    issueDate,
    validUntil,
    publicDescription,
    isDemo,
  } = recognition;

  const issueDateLabel = formatDisplayDate(issueDate);
  const validUntilLabel = validUntil ? formatDisplayDate(validUntil) : '';

  return (
    <article className="flex h-full min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-elevated p-6 shadow-sm">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="primary">{recordType}</Badge>
          {!isDemo && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-petrol-teal dark:text-turmeric-yellow">
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                verified
              </span>
              <span>Verified</span>
            </span>
          )}
        </div>

        <h2 className="font-display text-xl break-words text-on-surface">{title}</h2>

        {issuingOrganisation?.trim() && (
          <p className="text-sm font-medium break-words text-on-surface-muted">
            Issued by: <span className="text-on-surface">{issuingOrganisation}</span>
          </p>
        )}

        {publicDescription && (
          <p className="text-sm leading-relaxed break-words text-on-surface-muted">
            {publicDescription}
          </p>
        )}
      </div>

      {(issueDateLabel || validUntilLabel) && (
        <dl className="space-y-2 border-t border-border-subtle pt-4 text-xs text-on-surface-muted">
          {issueDateLabel && (
            <div className="flex min-w-0 items-start gap-2">
              <dt className="shrink-0 font-semibold text-on-surface">Issued:</dt>
              <dd className="min-w-0 break-words">{issueDateLabel}</dd>
            </div>
          )}
          {validUntilLabel && (
            <div className="flex min-w-0 items-start gap-2">
              <dt className="shrink-0 font-semibold text-on-surface">Valid until:</dt>
              <dd className="min-w-0 break-words">{validUntilLabel}</dd>
            </div>
          )}
        </dl>
      )}
    </article>
  );
}
