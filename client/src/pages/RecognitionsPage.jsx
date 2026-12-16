import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  RECOGNITION_TYPE_FILTERS,
  getRecognitionsList,
  normalizeRecordTypeFilter,
} from '../api/recognitionsService.js';
import { getVisitorIllustration } from '../api/visitorIllustrationData.js';
import { RecognitionCard } from '../components/cards/RecognitionCard.jsx';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

function getEmptyCopy(recordType) {
  if (recordType !== 'All') {
    return {
      title: `No published ${recordType.toLowerCase()} records`,
      description: `There are currently no verified ${recordType.toLowerCase()} records published.`,
      icon: 'verified',
    };
  }
  return {
    title: 'No published recognitions',
    description:
      'There are currently no verified association recognitions or affiliations published.',
    icon: 'verified',
  };
}

export function RecognitionsPage() {
  useDocumentTitle('Recognitions');
  const [searchParams, setSearchParams] = useSearchParams();
  const { value: activeType, isInvalid: isInvalidType } = normalizeRecordTypeFilter(
    searchParams.get('type')
  );

  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${activeType}:${retryCount}`;
  const [state, setState] = useState({ loadedKey: '', items: [], error: '' });

  useEffect(() => {
    let cancelled = false;

    getRecognitionsList({ recordType: activeType }).then(
      ({ items }) => {
        if (!cancelled) {
          setState({ loadedKey: requestKey, items, error: '' });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: requestKey,
            items: [],
            error: 'Unable to load official recognitions right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [activeType, requestKey]);

  function handleTypeChange(recordType) {
    if (recordType === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ type: recordType });
    }
  }

  const isLoading = state.loadedKey !== requestKey;
  const items = !isLoading && !state.error ? state.items : [];
  const emptyCopy = getEmptyCopy(activeType);

  return (
    <>
      <section className="bg-surface pt-12 pb-8 md:pt-16 md:pb-10">
        <Container>
          <Reveal>
            <SectionHeader
              as="h1"
              eyebrow="Official Standing"
              title="Recognitions & Affiliations"
              subtitle="Verified institutional recognitions, official affiliations, certificates, and registrations received by the Koraput District Wushu Association."
            />

            <div
              role="group"
              aria-label="Filter recognitions by record type"
              className="mt-6 flex flex-wrap gap-2.5"
            >
              {RECOGNITION_TYPE_FILTERS.map((typeOption) => {
                const isSelected = activeType === typeOption;
                return (
                  <button
                    key={typeOption}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleTypeChange(typeOption)}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-turmeric-yellow ${
                      isSelected
                        ? 'border-petrol-teal bg-petrol-teal text-white shadow-xs dark:border-turmeric-yellow dark:bg-turmeric-yellow dark:text-dark-background'
                        : 'border-border-subtle bg-surface-elevated text-on-surface hover:border-petrol-teal/60 hover:bg-surface-container dark:hover:border-turmeric-yellow/70 dark:hover:bg-surface-container'
                    }`}
                  >
                    {typeOption}
                  </button>
                );
              })}
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-surface-container py-10 md:py-12">
        <Container>
          {isInvalidType && (
            <div
              role="status"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-elevated px-4 py-3 text-xs text-on-surface-muted"
            >
              <span>
                Unrecognized filter parameter ignored. Showing verified and published recognitions.
              </span>
              <button
                type="button"
                onClick={() => handleTypeChange('All')}
                className="cursor-pointer font-semibold text-terracotta-deep underline hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal dark:text-turmeric-yellow dark:focus-visible:ring-turmeric-yellow"
              >
                Clear URL filter
              </button>
            </div>
          )}

          {isLoading && <LoadingState message="Loading verified recognitions..." />}

          {!isLoading && state.error && (
            <ErrorState
              title="Unable to load recognitions"
              description={state.error}
              onRetry={() => setRetryCount((n) => n + 1)}
            />
          )}

          {!isLoading && !state.error && items.length === 0 && (
            <EmptyState
              title={emptyCopy.title}
              description={emptyCopy.description}
              icon={emptyCopy.icon}
              media={getVisitorIllustration('recognitions')}
              eyebrow="Verified association records"
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  {activeType !== 'All' && (
                    <Button variant="primary" size="sm" onClick={() => handleTypeChange('All')}>
                      View All Types
                    </Button>
                  )}
                  <Button to="/about-us" variant="secondary" size="sm">
                    About Us
                  </Button>
                  <Button to="/achievements" variant="ghost" size="sm">
                    Achievements
                  </Button>
                  <Button to="/contact-us" variant="ghost" size="sm">
                    Contact Us
                  </Button>
                </div>
              }
            />
          )}

          {!isLoading && !state.error && items.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <RecognitionCard key={item.recordId || item.title} recognition={item} />
              ))}
            </div>
          )}
        </Container>
      </section>

      <section className="bg-surface py-12 md:py-16">
        <Container>
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border-subtle bg-surface-elevated p-8 shadow-sm md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
                  Association Governance
                </p>
                <h2 className="mt-1 font-display text-2xl text-on-surface sm:text-3xl">
                  About the Association &amp; Officials
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-on-surface-muted">
                  Review verified organizational details, public office-bearers, or reach out with
                  official verification enquiries.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button to="/about-us" variant="primary" size="sm">
                  About Us
                </Button>
                <Button to="/members" variant="secondary" size="sm">
                  Association Members
                </Button>
                <Button to="/contact-us" variant="ghost" size="sm">
                  Contact Us
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
