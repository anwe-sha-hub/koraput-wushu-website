import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  EVENT_STATUS_FILTERS,
  EVENT_TYPE_FILTERS,
  getEventsList,
  normalizeStatusFilter,
  normalizeTypeFilter,
} from '../api/eventsService.js';
import { getVisitorIllustration } from '../api/visitorIllustrationData.js';
import { EventCard } from '../components/cards/EventCard.jsx';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

function getEmptyCopy(status, eventType) {
  if (status !== 'All' || eventType !== 'All') {
    const parts = [status !== 'All' ? status : '', eventType !== 'All' ? eventType : '']
      .filter(Boolean)
      .join(' ');
    return {
      title: `No matching ${parts.toLowerCase()} events`,
      description: `No verified ${parts.toLowerCase()} events match this selection.`,
      icon: 'event',
    };
  }
  return {
    title: 'No published events',
    description:
      'No verified association events are published at this time. Official event details and any related sub-events will appear here when available.',
    icon: 'event',
  };
}

export function EventsPage() {
  useDocumentTitle('Events');
  const [searchParams, setSearchParams] = useSearchParams();
  const { value: activeStatus, isInvalid: isInvalidStatus } = normalizeStatusFilter(
    searchParams.get('status')
  );
  const { value: activeType, isInvalid: isInvalidType } = normalizeTypeFilter(
    searchParams.get('type')
  );
  const hasInvalidQueryFilter = isInvalidStatus || isInvalidType;
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${activeStatus}:${activeType}:${retryCount}`;
  const [state, setState] = useState({
    loadedKey: '',
    items: [],
    subEventCounts: {},
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getEventsList({ status: activeStatus, eventType: activeType }).then(
      ({ items, subEventCounts }) => {
        if (!cancelled) {
          setState({ loadedKey: requestKey, items, subEventCounts, error: '' });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: requestKey,
            items: [],
            subEventCounts: {},
            error: 'Unable to load events right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [activeStatus, activeType, requestKey]);

  function updateFilters(nextStatus, nextType) {
    const params = {};
    if (nextStatus && nextStatus !== 'All') params.status = nextStatus;
    if (nextType && nextType !== 'All') params.type = nextType;
    setSearchParams(params);
  }

  const isLoading = state.loadedKey !== requestKey;
  const items = !isLoading && !state.error ? state.items : [];
  const hasFilters = activeStatus !== 'All' || activeType !== 'All';
  const emptyCopy = getEmptyCopy(activeStatus, activeType);

  return (
    <>
      <section className="bg-surface pt-12 pb-8 md:pt-16 md:pb-10">
        <Container>
          <Reveal>
            <SectionHeader
              as="h1"
              eyebrow="Calendar"
              title="Events"
              subtitle="Browse published district competitions, championships, camps, workshops, and related sub-events across Koraput."
            />

            <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="group"
                aria-label="Filter events by status"
                className="flex flex-wrap gap-2.5"
              >
                {EVENT_STATUS_FILTERS.map((statusOption) => {
                  const isSelected = activeStatus === statusOption;
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => updateFilters(statusOption, activeType)}
                      className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-turmeric-yellow ${
                        isSelected
                          ? 'border-petrol-teal bg-petrol-teal text-white shadow-xs dark:border-turmeric-yellow dark:bg-turmeric-yellow dark:text-dark-background'
                          : 'border-border-subtle bg-surface-elevated text-on-surface hover:border-petrol-teal/60 hover:bg-surface-container dark:hover:border-turmeric-yellow/70 dark:hover:bg-surface-container'
                      }`}
                    >
                      {statusOption}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 self-start lg:self-auto">
                <label
                  htmlFor="event-type-filter"
                  className="text-xs font-semibold tracking-wider text-on-surface-muted uppercase"
                >
                  Type
                </label>
                <select
                  id="event-type-filter"
                  value={activeType}
                  onChange={(e) => updateFilters(activeStatus, e.target.value)}
                  className="rounded-full border border-border-subtle bg-surface-elevated px-4 py-2 text-xs font-semibold text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal dark:focus-visible:ring-turmeric-yellow"
                >
                  {EVENT_TYPE_FILTERS.map((typeOption) => (
                    <option
                      key={typeOption}
                      value={typeOption}
                      className="bg-surface-elevated text-on-surface"
                    >
                      {typeOption}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-surface-container py-10 md:py-12">
        <Container>
          {hasInvalidQueryFilter && (
            <div
              role="status"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-elevated px-4 py-3 text-xs text-on-surface-muted"
            >
              <span>Unrecognized filter parameter ignored. Showing matching published events.</span>
              <button
                type="button"
                onClick={() => updateFilters('All', 'All')}
                className="cursor-pointer font-semibold text-terracotta-deep underline hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal dark:text-turmeric-yellow dark:focus-visible:ring-turmeric-yellow"
              >
                Clear URL filters
              </button>
            </div>
          )}

          {isLoading && <LoadingState message="Loading association events..." />}

          {!isLoading && state.error && (
            <ErrorState
              title="Unable to load events"
              description={state.error}
              onRetry={() => setRetryCount((n) => n + 1)}
            />
          )}

          {!isLoading && !state.error && items.length === 0 && (
            <>
              <EmptyState
                title={emptyCopy.title}
                description={emptyCopy.description}
                icon={emptyCopy.icon}
                media={getVisitorIllustration('events')}
                eyebrow="Association calendar"
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    {hasFilters && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => updateFilters('All', 'All')}
                      >
                        View All Events
                      </Button>
                    )}
                    <Button to="/news" variant="secondary" size="sm">
                      News &amp; Announcements
                    </Button>
                    <Button to="/about-us" variant="ghost" size="sm">
                      About Us
                    </Button>
                    <Button to="/contact-us" variant="ghost" size="sm">
                      Contact Us
                    </Button>
                  </div>
                }
              />
            </>
          )}

          {!isLoading && !state.error && items.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((event) => (
                <EventCard
                  key={event.eventId}
                  event={event}
                  subEventCount={state.subEventCounts[event.eventId] || 0}
                />
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
