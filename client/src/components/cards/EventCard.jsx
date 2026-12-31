import { Link, useLocation } from 'react-router-dom';
import { formatDateRange } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';
import { MediaPlaceholder } from '../common/MediaPlaceholder.jsx';
import { getIllustrationMetadataForSource } from '../../api/visitorIllustrationData.js';

function getStatusBadgeVariant(status) {
  if (status === 'Upcoming') return 'official';
  if (status === 'Completed') return 'primary';
  return 'neutral';
}

export function EventCard({ event, subEventCount = 0 }) {
  const { search } = useLocation();
  const {
    eventId,
    slug,
    eventTitle,
    eventType,
    description,
    startDate,
    endDate,
    venue,
    poster,
    coverPhoto,
    status,
  } = event;

  const identifier = slug || eventId;
  const detailPath = identifier ? `/events/${encodeURIComponent(identifier)}` : '/events';
  const linkState = search ? { fromSearch: search } : undefined;
  const imageSrc = coverPhoto || poster;
  const imageAlt = event.isDemo ? getIllustrationMetadataForSource(imageSrc).altText : eventTitle;
  const dateLabel = formatDateRange(startDate, endDate);
  const venueLabel = venue?.trim() || '';

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm transition-colors hover:border-terracotta dark:hover:border-turmeric-yellow">
      <Link
        to={detailPath}
        state={linkState}
        className="flex h-full flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
      >
        <div>
          {imageSrc && (
            <MediaPlaceholder
              src={imageSrc}
              alt={imageAlt}
              label={eventType || status}
              caption={
                event.isDemo ? '' : eventType ? `${eventType} visual` : 'Official event visual'
              }
              icon="event"
              className="rounded-none border-0 border-b shadow-none"
            />
          )}

          <div className="flex flex-col gap-3 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {dateLabel && (
                <div className="inline-flex items-center gap-1.5 rounded-md bg-terracotta/15 px-3 py-1 text-xs font-semibold text-terracotta-deep tabular-nums dark:bg-turmeric-yellow/15 dark:text-turmeric-yellow">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    event
                  </span>
                  <span>{dateLabel}</span>
                </div>
              )}
              <Badge variant={getStatusBadgeVariant(status)}>{status}</Badge>
            </div>

            {eventType && (
              <div>
                <Badge variant="neutral">{eventType}</Badge>
              </div>
            )}

            <h2 className="font-display text-xl break-words text-on-surface transition-colors group-hover:text-terracotta-deep dark:group-hover:text-turmeric-yellow">
              {eventTitle}
            </h2>

            {venueLabel && (
              <p className="flex items-start gap-1.5 text-xs text-on-surface-muted">
                <span
                  className="material-symbols-outlined mt-0.5 shrink-0 text-[16px]"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <span className="min-w-0 break-words">{venueLabel}</span>
              </p>
            )}

            {description && (
              <p className="text-sm leading-relaxed break-words text-on-surface-muted">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="mx-6 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle py-4 text-xs font-semibold text-terracotta-deep dark:text-turmeric-yellow">
          <span className="text-on-surface-muted">
            {subEventCount > 0
              ? `${subEventCount} sub-event${subEventCount === 1 ? '' : 's'}`
              : 'Event details'}
          </span>
          <span className="inline-flex items-center gap-1">
            <span>View Event Details</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </span>
        </div>
      </Link>
    </article>
  );
}
