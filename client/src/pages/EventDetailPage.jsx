import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { getEventDetailByKey } from '../api/eventsService.js';
import {
  getVisitorIllustration,
  getIllustrationMetadataForSource,
} from '../api/visitorIllustrationData.js';
import { SubEventCard } from '../components/cards/SubEventCard.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { MediaPlaceholder } from '../components/common/MediaPlaceholder.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { formatDateRange, isSafeHttpUrl } from '../utils/formatters.js';

function getStatusBadgeVariant(status) {
  if (status === 'Upcoming') return 'official';
  if (status === 'Completed') return 'primary';
  return 'neutral';
}

export function EventDetailPage() {
  const { eventId } = useParams();
  const location = useLocation();
  const rawFromSearch = location.state?.fromSearch;
  const backToEventsPath =
    typeof rawFromSearch === 'string' && rawFromSearch.startsWith('?')
      ? `/events${rawFromSearch}`
      : '/events';
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${eventId || ''}:${retryCount}`;
  const [state, setState] = useState({
    loadedKey: '',
    event: null,
    subEvents: [],
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getEventDetailByKey(eventId).then(
      (result) => {
        if (!cancelled) {
          setState({
            loadedKey: requestKey,
            event: result?.event || null,
            subEvents: result?.subEvents || [],
            error: '',
          });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: requestKey,
            event: null,
            subEvents: [],
            error: 'Unable to load this event right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [eventId, requestKey]);

  const isLoading = state.loadedKey !== requestKey;
  const event = !isLoading && !state.error ? state.event : null;
  const subEvents = !isLoading && !state.error ? state.subEvents : [];
  useDocumentTitle(event?.eventTitle || 'Event Details');

  const dateLabel = event ? formatDateRange(event.startDate, event.endDate) : '';
  const venueLabel = event?.venue?.trim() || '';
  const imageSrc = event?.coverPhoto || event?.poster;
  const registrationHref =
    typeof event?.registrationUrl === 'string' ? event.registrationUrl.trim() : '';
  const canShowRegistration =
    Boolean(event) && event.status === 'Upcoming' && isSafeHttpUrl(registrationHref);
  const paragraphs =
    typeof event?.description === 'string'
      ? event.description
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
      : [];

  return (
    <>
      <section className="bg-surface pt-10 pb-12 md:pt-14 md:pb-16">
        <Container>
          <div className="mb-8">
            <Button to={backToEventsPath} variant="secondary" size="sm">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to Events</span>
            </Button>
          </div>

          {isLoading && <LoadingState message="Loading event details..." />}

          {!isLoading && state.error && (
            <ErrorState
              titleAs="h1"
              title="Unable to load event"
              description={state.error}
              onRetry={() => setRetryCount((n) => n + 1)}
            />
          )}

          {!isLoading && !state.error && !event && (
            <EmptyState
              titleAs="h1"
              title="Event unavailable"
              description="This event record is not available for public viewing. Browse the event archive or other official association information."
              icon="event"
              media={getVisitorIllustration('events')}
              eyebrow="Association calendar"
              action={
                <>
                  <Button to={backToEventsPath} variant="primary" size="sm">
                    Browse Events
                  </Button>
                  <Button to="/news" variant="secondary" size="sm">
                    News
                  </Button>
                  <Button to="/about-us" variant="ghost" size="sm">
                    About Us
                  </Button>
                </>
              }
            />
          )}

          {!isLoading && !state.error && event && (
            <article className="mx-auto flex max-w-4xl flex-col gap-6 rounded-2xl border border-border-subtle bg-surface-elevated p-6 break-words shadow-sm md:p-10">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant={getStatusBadgeVariant(event.status)}>{event.status}</Badge>
                {event.eventType && <Badge variant="neutral">{event.eventType}</Badge>}
              </div>

              <h1 className="font-display text-3xl leading-tight text-on-surface sm:text-4xl">
                {event.eventTitle}
              </h1>

              {(dateLabel || venueLabel) && (
                <dl className="grid gap-4 rounded-xl border border-border-subtle bg-surface-container/60 p-4 text-sm sm:grid-cols-2">
                  {dateLabel && (
                    <div className="flex min-w-0 items-start gap-2.5">
                      <dt className="sr-only">Dates</dt>
                      <span
                        className="material-symbols-outlined mt-0.5 shrink-0 text-[18px] text-terracotta dark:text-turmeric-yellow"
                        aria-hidden="true"
                      >
                        event
                      </span>
                      <dd className="min-w-0 font-medium break-words text-on-surface">
                        {dateLabel}
                      </dd>
                    </div>
                  )}

                  {venueLabel && (
                    <div className="flex min-w-0 items-start gap-2.5">
                      <dt className="sr-only">Venue</dt>
                      <span
                        className="material-symbols-outlined mt-0.5 shrink-0 text-[18px] text-terracotta dark:text-turmeric-yellow"
                        aria-hidden="true"
                      >
                        location_on
                      </span>
                      <dd className="min-w-0 font-medium break-words text-on-surface">
                        {venueLabel}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {imageSrc && (
                <MediaPlaceholder
                  src={imageSrc}
                  alt={
                    event.isDemo
                      ? getIllustrationMetadataForSource(imageSrc).altText
                      : event.eventTitle
                  }
                  label={event.eventType || event.status}
                  caption={
                    event.isDemo
                      ? ''
                      : event.coverPhoto
                        ? 'Event cover photograph'
                        : 'Official event poster'
                  }
                  icon="event"
                />
              )}

              {paragraphs.length > 0 && (
                <div className="space-y-4 border-t border-border-subtle pt-6 text-base leading-relaxed text-on-surface">
                  {paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              )}

              {canShowRegistration && (
                <div className="border-t border-border-subtle pt-5">
                  <a
                    href={registrationHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-6 py-3 text-sm font-semibold tracking-wide text-on-secondary transition-colors hover:bg-terracotta-deep hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
                  >
                    <span>Event Registration Info</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                </div>
              )}
            </article>
          )}
        </Container>
      </section>

      {!isLoading && !state.error && event && (
        <section className="bg-surface-container py-12 md:py-16">
          <Container>
            <div className="mx-auto flex max-w-4xl flex-col gap-8">
              <SectionHeader
                eyebrow="Schedule & Divisions"
                title="Sub-Events"
                subtitle="Specific sub-events and activities associated with this parent event."
              />

              {subEvents.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2">
                  {subEvents.map((subEvent) => (
                    <SubEventCard key={subEvent.subEventId} subEvent={subEvent} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No sub-events listed"
                  description="No published sub-event details are attached to this parent event."
                  icon="event_note"
                  media={getVisitorIllustration('events')}
                  eyebrow="Event schedule"
                  action={
                    <Button to="/events" variant="secondary" size="sm">
                      Browse Events
                    </Button>
                  }
                />
              )}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
