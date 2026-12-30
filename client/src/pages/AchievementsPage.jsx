import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ACHIEVEMENT_DISCIPLINE_FILTERS,
  ACHIEVEMENT_LEVEL_FILTERS,
  getAchievementsList,
  normalizeDisciplineFilter,
  normalizeLevelFilter,
} from '../api/achievementsService.js';
import { AchievementCard } from '../components/cards/AchievementCard.jsx';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

function getEmptyCopy(discipline, level) {
  if (discipline !== 'All' || level !== 'All') {
    const parts = [level !== 'All' ? level : '', discipline !== 'All' ? discipline : '']
      .filter(Boolean)
      .join(' ');
    return {
      title: `No matching ${parts.toLowerCase()} achievements`,
      description: `There are no verified ${parts.toLowerCase()} competition results published.`,
      icon: 'emoji_events',
    };
  }
  return {
    title: 'No verified achievements published',
    description:
      'There are currently no verified competition results published for the association.',
    icon: 'emoji_events',
  };
}

export function AchievementsPage() {
  useDocumentTitle('Achievements');
  const [searchParams, setSearchParams] = useSearchParams();
  const { value: activeDiscipline, isInvalid: isInvalidDiscipline } = normalizeDisciplineFilter(
    searchParams.get('discipline')
  );
  const { value: activeLevel, isInvalid: isInvalidLevel } = normalizeLevelFilter(
    searchParams.get('level')
  );
  const hasInvalidQueryFilter = isInvalidDiscipline || isInvalidLevel;

  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${activeDiscipline}:${activeLevel}:${retryCount}`;
  const [state, setState] = useState({
    loadedKey: '',
    items: [],
    demoItems: [],
    summary: { total: 0, gold: 0, silver: 0, bronze: 0 },
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getAchievementsList({ discipline: activeDiscipline, level: activeLevel }).then(
      ({ items, demoItems, summary }) => {
        if (!cancelled) {
          setState({
            loadedKey: requestKey,
            items,
            demoItems: demoItems ?? [],
            summary,
            error: '',
          });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: requestKey,
            items: [],
            demoItems: [],
            summary: { total: 0, gold: 0, silver: 0, bronze: 0 },
            error: 'Unable to load verified achievements right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [activeDiscipline, activeLevel, requestKey]);

  function updateFilters(nextDiscipline, nextLevel) {
    const params = {};
    if (nextDiscipline && nextDiscipline !== 'All') params.discipline = nextDiscipline;
    if (nextLevel && nextLevel !== 'All') params.level = nextLevel;
    setSearchParams(params);
  }

  const isLoading = state.loadedKey !== requestKey;
  const items = !isLoading && !state.error ? state.items : [];
  const demoItems = !isLoading && !state.error ? (state.demoItems ?? []) : [];
  const hasFilters = activeDiscipline !== 'All' || activeLevel !== 'All';
  const emptyCopy = getEmptyCopy(activeDiscipline, activeLevel);

  return (
    <>
      <section className="bg-surface pt-12 pb-8 md:pt-16 md:pb-10">
        <Container>
          <Reveal>
            <SectionHeader
              as="h1"
              eyebrow="Competition records"
              title="Achievements"
              subtitle="Competition results and achievements."
            />

            <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="group"
                aria-label="Filter achievements by discipline"
                className="flex flex-wrap gap-2.5"
              >
                {ACHIEVEMENT_DISCIPLINE_FILTERS.map((disciplineOption) => {
                  const isSelected = activeDiscipline === disciplineOption;
                  return (
                    <button
                      key={disciplineOption}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => updateFilters(disciplineOption, activeLevel)}
                      className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-turmeric-yellow ${
                        isSelected
                          ? 'border-petrol-teal bg-petrol-teal text-white shadow-xs dark:border-turmeric-yellow dark:bg-turmeric-yellow dark:text-dark-background'
                          : 'border-border-subtle bg-surface-elevated text-on-surface hover:border-petrol-teal/60 hover:bg-surface-container dark:hover:border-turmeric-yellow/70 dark:hover:bg-surface-container'
                      }`}
                    >
                      {disciplineOption}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 self-start lg:self-auto">
                <label
                  htmlFor="achievement-level-filter"
                  className="text-xs font-semibold tracking-wider text-on-surface-muted uppercase"
                >
                  Level
                </label>
                <select
                  id="achievement-level-filter"
                  value={activeLevel}
                  onChange={(e) => updateFilters(activeDiscipline, e.target.value)}
                  className="rounded-full border border-border-subtle bg-surface-elevated px-4 py-2 text-xs font-semibold text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal dark:focus-visible:ring-turmeric-yellow"
                >
                  {ACHIEVEMENT_LEVEL_FILTERS.map((levelOption) => (
                    <option
                      key={levelOption}
                      value={levelOption}
                      className="bg-surface-elevated text-on-surface"
                    >
                      {levelOption}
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
              <span>Unrecognized filter parameter ignored. Showing achievement records.</span>
              <button
                type="button"
                onClick={() => updateFilters('All', 'All')}
                className="cursor-pointer font-semibold text-terracotta-deep underline hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal dark:text-turmeric-yellow dark:focus-visible:ring-turmeric-yellow"
              >
                Clear URL filters
              </button>
            </div>
          )}

          {isLoading && <LoadingState message="Loading achievement records..." />}

          {!isLoading && state.error && (
            <ErrorState
              title="Unable to load achievements"
              description={state.error}
              onRetry={() => setRetryCount((n) => n + 1)}
            />
          )}

          {!isLoading && !state.error && items.length === 0 && demoItems.length === 0 && (
            <EmptyState
              title={emptyCopy.title}
              description={emptyCopy.description}
              icon={emptyCopy.icon}
              eyebrow="Verified competition records"
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  {hasFilters && (
                    <Button variant="primary" size="sm" onClick={() => updateFilters('All', 'All')}>
                      View All Achievements
                    </Button>
                  )}
                  <Button to="/events" variant="secondary" size="sm">
                    Events
                  </Button>
                  <Button to="/recognitions" variant="ghost" size="sm">
                    Recognitions
                  </Button>
                  <Button to="/about-us" variant="ghost" size="sm">
                    About Us
                  </Button>
                </div>
              }
            />
          )}

          {!isLoading && !state.error && items.length > 0 && (
            <div className="flex flex-col gap-8">
              <div className="grid grid-cols-2 gap-4 rounded-2xl border border-border-subtle bg-surface-elevated p-5 shadow-xs sm:grid-cols-4">
                <div>
                  <p className="font-display text-2xl text-on-surface tabular-nums">
                    {state.summary.total}
                  </p>
                  <p className="text-xs text-on-surface-muted">Records</p>
                </div>
                <div>
                  <p className="font-display text-2xl text-on-surface tabular-nums">
                    {state.summary.gold}
                  </p>
                  <p className="text-xs text-on-surface-muted">Gold</p>
                </div>
                <div>
                  <p className="font-display text-2xl text-on-surface tabular-nums">
                    {state.summary.silver}
                  </p>
                  <p className="text-xs text-on-surface-muted">Silver</p>
                </div>
                <div>
                  <p className="font-display text-2xl text-on-surface tabular-nums">
                    {state.summary.bronze}
                  </p>
                  <p className="text-xs text-on-surface-muted">Bronze</p>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <AchievementCard
                    key={item.achievementId || `${item.competitionName}-${item.resultOrMedal}`}
                    achievement={item}
                  />
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>

      {demoItems.length > 0 && (
        <section className="bg-surface-container py-10 md:py-12">
          <Container>
            <Reveal>
              <SectionHeader
                eyebrow="Demo preview"
                title="Demo Achievements — Preview"
                subtitle="Fictional demonstration records — not verified association results."
              />
            </Reveal>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-10">
              {demoItems.map((item) => (
                <AchievementCard
                  key={item.achievementId || `${item.competitionName}-${item.resultOrMedal}`}
                  achievement={item}
                />
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="bg-surface py-12 md:py-16">
        <Container>
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border-subtle bg-petrol-teal p-8 text-mineral-ivory md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-widest text-turmeric-yellow uppercase">
                  Official Standing &amp; Calendar
                </p>
                <h2 className="mt-1 font-display text-2xl text-white sm:text-3xl">
                  Recognitions, Events &amp; Media
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-mineral-ivory/85">
                  Browse published association recognition records, district events, and gallery
                  albums.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button to="/recognitions" variant="primary" size="sm">
                  Recognitions
                </Button>
                <Button
                  to="/events"
                  variant="secondary"
                  size="sm"
                  className="!border-turmeric-yellow !text-turmeric-yellow hover:!bg-turmeric-yellow hover:!text-dark-background"
                >
                  Events
                </Button>
                <Button
                  to="/gallery"
                  variant="secondary"
                  size="sm"
                  className="!border-white/40 !text-white hover:!bg-white hover:!text-dark-background"
                >
                  Gallery
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
