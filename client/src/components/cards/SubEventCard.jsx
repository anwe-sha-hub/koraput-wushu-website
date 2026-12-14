import { formatDateTime } from '../../utils/formatters.js';
import { MediaPlaceholder } from '../common/MediaPlaceholder.jsx';

/**
 * Displays a Sub-event nested under its parent Event.
 * When sub-event dateTime or venueOrLocation is omitted, applies a frontend-only display
 * fallback to the parent event values (pending P-06 confirmation).
 */
export function SubEventCard({ subEvent, parentDateLabel, parentVenue }) {
  const { subEventId, title, description, dateTime, venueOrLocation, posterOrImage } = subEvent;

  const formattedDateTime = formatDateTime(dateTime);
  const validParentDate =
    parentDateLabel && parentDateLabel !== 'To be confirmed' ? parentDateLabel : '';
  const displayDate =
    formattedDateTime || (validParentDate ? `${validParentDate} (main event)` : 'To be confirmed');
  const displayVenue =
    venueOrLocation?.trim() ||
    (parentVenue?.trim() ? `Same as main event: ${parentVenue}` : 'To be confirmed');

  return (
    <article
      id={subEventId ? `sub-event-${subEventId}` : undefined}
      className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm"
    >
      {posterOrImage && (
        <MediaPlaceholder
          src={posterOrImage}
          alt={title}
          label="Sub-event"
          caption="Sub-event visual"
          icon="event_note"
          className="rounded-none border-0 border-b shadow-none"
        />
      )}

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wider text-terracotta-deep uppercase dark:text-turmeric-yellow">
            Sub-event
          </span>
          {subEventId && (
            <span className="text-xs text-on-surface-muted tabular-nums">{subEventId}</span>
          )}
        </div>

        <h3 className="font-display text-xl break-words text-on-surface">{title}</h3>

        {description && (
          <p className="text-sm leading-relaxed break-words text-on-surface-muted">{description}</p>
        )}

        <dl className="mt-auto space-y-2 border-t border-border-subtle pt-4 text-xs text-on-surface-muted">
          <div className="flex min-w-0 items-start gap-2">
            <dt className="sr-only">Date and time</dt>
            <span className="material-symbols-outlined shrink-0 text-[16px]" aria-hidden="true">
              schedule
            </span>
            <dd className="min-w-0 break-words">{displayDate}</dd>
          </div>
          <div className="flex min-w-0 items-start gap-2">
            <dt className="sr-only">Venue</dt>
            <span className="material-symbols-outlined shrink-0 text-[16px]" aria-hidden="true">
              location_on
            </span>
            <dd className="min-w-0 break-words">{displayVenue}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
