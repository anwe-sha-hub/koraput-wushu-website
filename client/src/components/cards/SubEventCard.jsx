import { formatDateTime } from '../../utils/formatters.js';
import { MediaPlaceholder } from '../common/MediaPlaceholder.jsx';
import { getIllustrationMetadataForSource } from '../../api/visitorIllustrationData.js';

export function SubEventCard({ subEvent }) {
  const { subEventId, title, description, dateTime, venueOrLocation, posterOrImage } = subEvent;
  const imageAlt = subEvent.isDemo
    ? getIllustrationMetadataForSource(posterOrImage).altText
    : title;

  const displayDate = formatDateTime(dateTime);
  const displayVenue = venueOrLocation?.trim() || '';

  return (
    <article
      id={subEventId ? `sub-event-${subEventId}` : undefined}
      className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm"
    >
      {posterOrImage && (
        <MediaPlaceholder
          src={posterOrImage}
          alt={imageAlt}
          label="Sub-event"
          caption={subEvent.isDemo ? '' : 'Sub-event visual'}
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

        {(displayDate || displayVenue) && (
          <dl className="mt-auto space-y-2 border-t border-border-subtle pt-4 text-xs text-on-surface-muted">
            {displayDate && (
              <div className="flex min-w-0 items-start gap-2">
                <dt className="sr-only">Date and time</dt>
                <span className="material-symbols-outlined shrink-0 text-[16px]" aria-hidden="true">
                  schedule
                </span>
                <dd className="min-w-0 break-words">{displayDate}</dd>
              </div>
            )}
            {displayVenue && (
              <div className="flex min-w-0 items-start gap-2">
                <dt className="sr-only">Venue</dt>
                <span className="material-symbols-outlined shrink-0 text-[16px]" aria-hidden="true">
                  location_on
                </span>
                <dd className="min-w-0 break-words">{displayVenue}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </article>
  );
}
