import { useEffect, useState } from 'react';
import { getAssociationProfile } from '../api/associationService.js';
import { getVisitorIllustration } from '../api/visitorIllustrationData.js';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { MediaFrame } from '../components/media/MediaFrame.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function AboutUsPage() {
  useDocumentTitle('About Us');
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState({
    loadedKey: '',
    profile: null,
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getAssociationProfile().then(
      (profile) => {
        if (!cancelled) {
          setState({ loadedKey: String(retryCount), profile, error: '' });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: String(retryCount),
            profile: null,
            error: 'Unable to load association profile right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const isLoading = state.loadedKey !== String(retryCount);
  const hasError = !isLoading && Boolean(state.error);
  const profile = !isLoading && !hasError ? state.profile : null;

  const organizationalRows = profile
    ? [
        { label: 'Official Name', value: profile.associationName },
        { label: 'District & State', value: `${profile.district}, ${profile.state}` },
        { label: 'Registration Number', value: profile.registrationNumber },
        { label: 'Established Year', value: profile.establishedYear },
        { label: 'Affiliation Details', value: profile.affiliationDetails },
        { label: 'Office Address', value: profile.officeAddress },
        { label: 'Public Email', value: profile.contactEmail },
        { label: 'Public Phone', value: profile.contactPhone },
      ].filter((row) => Boolean(row.value?.trim()))
    : [];
  const regionalMedia = getVisitorIllustration('koraputHills');

  return (
    <>
      {isLoading && <LoadingState message="Loading association profile..." />}

      {!isLoading && hasError && (
        <ErrorState
          title="Unable to load association profile"
          description={state.error}
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      )}

      {!isLoading && !hasError && profile && organizationalRows.length > 0 && (
        <>
          <section className="bg-surface py-14 md:py-20">
            <Container>
              <Reveal>
                <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                  <div className="lg:col-span-7">
                    <SectionHeader
                      as="h1"
                      eyebrow="The Association"
                      title="About Us"
                      subtitle={profile.aboutDescription}
                      action={
                        <div className="flex flex-wrap gap-3">
                          <Button to="/members" variant="primary">
                            <span>Association Members</span>
                            <span
                              className="material-symbols-outlined text-[18px]"
                              aria-hidden="true"
                            >
                              arrow_forward
                            </span>
                          </Button>
                          <Button to="/contact-us" variant="secondary">
                            <span>Contact Us</span>
                          </Button>
                        </div>
                      }
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <MediaFrame media={regionalMedia} loading="eager" fetchPriority="high" />
                  </div>
                </div>
              </Reveal>
            </Container>
          </section>

          <section className="bg-surface-container py-14 md:py-20">
            <Container>
              <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
                <Reveal className="flex flex-col gap-6 lg:col-span-7">
                  <div>
                    <p className="mb-2 text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
                      Purpose &amp; District Scope
                    </p>
                    <h2 className="font-display text-2xl text-on-surface sm:text-3xl">
                      Role of the District Association Website
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-on-surface-muted">
                      {profile.boundariesNote}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    {profile.scopeSummary.map((item) => (
                      <article
                        key={item.title}
                        className="flex flex-col gap-2 rounded-2xl border border-border-subtle bg-surface-elevated p-5 shadow-sm"
                      >
                        <span
                          className="material-symbols-outlined text-[24px] text-terracotta dark:text-turmeric-yellow"
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                        <h3 className="font-display text-lg text-on-surface">{item.title}</h3>
                        <p className="text-sm leading-relaxed text-on-surface-muted">
                          {item.description}
                        </p>
                      </article>
                    ))}
                  </div>
                </Reveal>

                <Reveal stagger={1} className="lg:col-span-5">
                  <div className="rounded-2xl border border-border-subtle bg-surface-elevated p-6 shadow-sm md:p-8">
                    <p className="text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
                      Organizational Record
                    </p>
                    <h2 className="mt-1 font-display text-2xl text-on-surface">
                      Association Profile
                    </h2>

                    <dl className="mt-5 divide-y divide-border-subtle text-sm">
                      {organizationalRows.map((row) => (
                        <div
                          key={row.label}
                          className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center sm:gap-4"
                        >
                          <dt className="text-on-surface-muted">{row.label}</dt>
                          <dd className="font-semibold text-on-surface">{row.value}</dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-5 flex gap-3 rounded-xl border border-border-subtle bg-surface-container/70 p-4">
                      <span
                        className="material-symbols-outlined mt-0.5 shrink-0 text-[20px] text-petrol-teal dark:text-turmeric-yellow"
                        aria-hidden="true"
                      >
                        verified_user
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-on-surface">
                          Verified details only
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-on-surface-muted">
                          Registration, address, affiliation and contact fields are omitted until
                          verified for public release.
                        </p>
                        <Button to="/contact-us" variant="ghost" size="sm" className="mt-2 !px-0">
                          Contact Us
                        </Button>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </div>
            </Container>
          </section>

          <section className="bg-surface py-14 md:py-16">
            <Container>
              <Reveal>
                <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border-subtle bg-petrol-teal p-8 text-mineral-ivory md:flex-row md:items-center">
                  <div className="max-w-xl">
                    <p className="text-xs font-semibold tracking-widest text-turmeric-yellow uppercase">
                      Continue Exploring
                    </p>
                    <h2 className="mt-1 font-display text-2xl text-white sm:text-3xl">
                      People, Recognitions &amp; Training Centres
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-mineral-ivory/85">
                      View public association officials, verified affiliations, or Koraput district
                      dojos.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button to="/members" variant="primary" size="sm">
                      Association Members
                    </Button>
                    <Button
                      to="/recognitions"
                      variant="secondary"
                      size="sm"
                      className="!border-turmeric-yellow !text-turmeric-yellow hover:!bg-turmeric-yellow hover:!text-dark-background"
                    >
                      Recognitions
                    </Button>
                    <Button
                      to="/dojos"
                      variant="secondary"
                      size="sm"
                      className="!border-white/40 !text-white hover:!bg-white hover:!text-dark-background"
                    >
                      Explore Dojos
                    </Button>
                  </div>
                </div>
              </Reveal>
            </Container>
          </section>
        </>
      )}

      {!isLoading && !hasError && profile && organizationalRows.length === 0 && (
        <EmptyState
          title="Association profile unavailable"
          description="No verified association details are available for public release yet."
          icon="badge"
          media={regionalMedia}
          eyebrow="Official directory"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button to="/contact-us" variant="primary" size="sm">
                Contact Us
              </Button>
            </div>
          }
        />
      )}
    </>
  );
}
