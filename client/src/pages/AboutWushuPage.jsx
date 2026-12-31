import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { normalizeMediaAsset } from '../api/mediaService.js';
import { VISITOR_ILLUSTRATIONS } from '../api/visitorIllustrationData.js';
import { getAboutWushuContent } from '../api/wushuService.js';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { MediaFrame } from '../components/media/MediaFrame.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { DisciplineSection } from '../components/wushu/DisciplineSection.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function AboutWushuPage() {
  useDocumentTitle('About Wushu');
  const { hash } = useLocation();
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState({
    loadedKey: '',
    content: null,
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getAboutWushuContent().then(
      (content) => {
        if (!cancelled) {
          setState({ loadedKey: String(retryCount), content, error: '' });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: String(retryCount),
            content: null,
            error: 'Unable to load Wushu discipline information right now. Please try again.',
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
  const content = !isLoading && !hasError ? state.content : null;

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [hash]);

  const taoluOverviewMedia = normalizeMediaAsset(VISITOR_ILLUSTRATIONS.taoluForms);
  const sandaMedia = normalizeMediaAsset(VISITOR_ILLUSTRATIONS.sandaPractice);

  const { introduction, disciplines, values } = content ?? {
    introduction: null,
    disciplines: [],
    values: [],
  };

  const [taolu, sanda] = disciplines;

  const hasContent = Boolean(
    content && introduction && disciplines.length > 0 && values.length > 0
  );

  return (
    <>
      {isLoading && <LoadingState message="Loading Wushu discipline information..." />}

      {!isLoading && hasError && (
        <ErrorState
          title="Unable to load Wushu information"
          description={state.error}
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      )}

      {!isLoading && !hasError && !hasContent && (
        <EmptyState
          title="Wushu discipline information unavailable"
          description="No Wushu discipline details are available for public release yet."
          icon="badge"
          media={taoluOverviewMedia}
          eyebrow="About Wushu"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button to="/contact-us" variant="primary" size="sm">
                Contact Us
              </Button>
            </div>
          }
        />
      )}

      {!isLoading && !hasError && hasContent && (
        <>
          <section className="relative overflow-hidden bg-surface py-14 md:py-20">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(18,63,67,0.08),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(198,106,74,0.08),_transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_right,_rgba(227,185,91,0.12),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(198,106,74,0.12),_transparent_50%)]"
              aria-hidden="true"
            />

            <Container className="relative z-10">
              <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <Reveal className="flex flex-col gap-5 lg:col-span-6">
                  <SectionHeader
                    as="h1"
                    eyebrow={introduction.eyebrow}
                    title={introduction.title}
                    subtitle={introduction.summary}
                  />

                  <div className="flex items-center gap-2.5" aria-hidden="true">
                    <span className="h-0.5 w-12 rounded-full bg-terracotta" />
                    <span className="h-2 w-2 rounded-full bg-turmeric-yellow" />
                  </div>

                  <p className="max-w-xl text-sm leading-relaxed text-on-surface-muted">
                    {introduction.overviewNote}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button to="/dojos" variant="primary" size="md">
                      <span>Explore Dojos</span>
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        arrow_forward
                      </span>
                    </Button>
                    <Button href="#taolu" variant="secondary" size="md">
                      Taolu (Forms)
                    </Button>
                    <Button href="#sanda" variant="secondary" size="md">
                      Sanda (Sparring)
                    </Button>
                  </div>
                </Reveal>

                {taoluOverviewMedia.src && (
                  <Reveal stagger={1} className="lg:col-span-6">
                    <div className="rounded-2xl border border-petrol-teal/20 bg-surface-elevated/60 p-2 shadow-md dark:border-turmeric-yellow/25">
                      <MediaFrame
                        media={taoluOverviewMedia}
                        className="shadow-none"
                        loading="eager"
                        fetchPriority="high"
                      />
                    </div>
                  </Reveal>
                )}
              </div>
            </Container>
          </section>

          {taolu && (
            <DisciplineSection discipline={taolu} surface="container" mediaPosition="right" />
          )}

          {sanda && (
            <DisciplineSection
              discipline={sanda}
              surface="default"
              mediaPosition="left"
              mediaOverride={sandaMedia}
            />
          )}

          <section className="bg-petrol-teal py-14 text-mineral-ivory md:py-20">
            <Container>
              <Reveal>
                <div className="max-w-2xl">
                  <p className="mb-2 text-xs font-semibold tracking-widest text-turmeric-yellow uppercase">
                    Foundations
                  </p>
                  <h2 className="font-display text-3xl text-white sm:text-4xl">
                    Values &amp; Principles of Wushu Training
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-mineral-ivory/85">
                    Across both forms and sparring, training emphasizes character, safety, and
                    progressive technical growth.
                  </p>
                </div>

                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {values.map((item, idx) => (
                    <Reveal key={item.title} stagger={(idx % 4) + 1}>
                      <article className="flex h-full flex-col gap-3 rounded-2xl border border-white/15 bg-dark-background/35 p-6">
                        <span
                          className="material-symbols-outlined text-[28px] text-turmeric-yellow"
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                        <h3 className="font-display text-xl text-white">{item.title}</h3>
                        <p className="text-sm leading-relaxed text-mineral-ivory/85">
                          {item.description}
                        </p>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </Reveal>
            </Container>
          </section>

          <section className="bg-surface-container py-14 md:py-16">
            <Container>
              <Reveal>
                <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border-subtle bg-surface-elevated p-8 shadow-sm md:flex-row md:items-center">
                  <div className="max-w-xl">
                    <p className="text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
                      Take the Next Step
                    </p>
                    <h2 className="mt-1 font-display text-2xl text-on-surface sm:text-3xl">
                      Training Centres, Events &amp; Visitor Questions
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-on-surface-muted">
                      Browse public information about dojos and events, read visitor FAQs, or check
                      Contact Us for current enquiry availability.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button to="/dojos" variant="primary" size="sm">
                      Explore Dojos
                    </Button>
                    <Button to="/events" variant="secondary" size="sm">
                      Events
                    </Button>
                    <Button to="/faqs" variant="secondary" size="sm">
                      FAQs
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
      )}
    </>
  );
}
