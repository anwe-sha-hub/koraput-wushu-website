import { useEffect, useState } from 'react';
import { getFaqsList } from '../api/faqsService.js';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function FaqsPage() {
  useDocumentTitle('FAQs');
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState({
    loadedKey: '',
    items: [],
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getFaqsList().then(
      ({ items }) => {
        if (!cancelled) {
          setState({ loadedKey: String(retryCount), items, error: '' });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: String(retryCount),
            items: [],
            error: 'Unable to load approved FAQs right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const isLoading = state.loadedKey !== String(retryCount);

  return (
    <>
      <section className="relative overflow-hidden bg-petrol-teal py-16 text-mineral-ivory md:py-24">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(circle at 82% 18%, rgba(227,185,91,0.28), transparent 30%), radial-gradient(circle at 75% 100%, rgba(198,106,74,0.32), transparent 38%)',
          }}
        />
        <Container className="relative">
          <Reveal>
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <SectionHeader
                  as="h1"
                  eyebrow="Visitor information"
                  title="Frequently asked questions"
                  subtitle="A clear home for approved answers from the Koraput District Wushu Association."
                  className="[&_h1]:!text-mineral-ivory [&_p]:!text-mineral-ivory/80 [&>div>p:first-child]:!text-turmeric-yellow"
                />
                <p className="mt-6 max-w-2xl text-sm leading-relaxed text-mineral-ivory/85 md:text-base">
                  This page shares answers approved for visitors. No FAQs are currently available
                  for publication.
                </p>
              </div>

              <div className="mx-auto flex aspect-square w-44 items-center justify-center rounded-full border border-turmeric-yellow/35 bg-dark-background/20 md:w-56 lg:col-span-4">
                <span
                  className="font-display text-[8rem] leading-none text-turmeric-yellow/90 md:text-[10rem]"
                  aria-hidden="true"
                >
                  ?
                </span>
                <span className="sr-only">Frequently asked questions</span>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-surface-container py-12 md:py-16">
        <Container>
          <div className="mx-auto max-w-4xl">
            <Reveal>
              <div className="mb-8">
                <SectionHeader
                  eyebrow="Approved answers"
                  title="Your questions matter"
                  subtitle="Browse answers approved for public visitors."
                />
              </div>
            </Reveal>

            {isLoading && <LoadingState message="Loading approved FAQs..." />}

            {!isLoading && state.error && (
              <ErrorState
                title="Unable to load FAQs"
                description={state.error}
                onRetry={() => setRetryCount((count) => count + 1)}
              />
            )}

            {!isLoading && !state.error && state.items.length === 0 && (
              <EmptyState
                title="No approved FAQs published"
                description="No visitor questions and answers have been approved for publication yet. Check Contact Us for the current status of public contact options."
                icon="help"
                eyebrow="Visitor questions"
                action={
                  <Button to="/contact-us" variant="secondary" size="sm">
                    Contact Us
                  </Button>
                }
              />
            )}

            {!isLoading && !state.error && state.items.length > 0 && (
              <div className="space-y-4">
                {state.items.map((faq) => (
                  <article
                    key={faq.faqId || faq.faq_id || faq.question}
                    className="rounded-2xl border border-border-subtle bg-surface-elevated p-6 shadow-sm md:p-8"
                  >
                    <h2 className="font-display text-xl text-on-surface md:text-2xl">
                      {faq.question}
                    </h2>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-on-surface-muted md:text-base">
                      {faq.answer}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="bg-surface py-12 md:py-16">
        <Container>
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-terracotta p-7 text-on-secondary sm:p-9 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-widest uppercase">
                  Need to get in touch?
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl">Contact the association</h2>
                <p className="mt-2 text-sm leading-relaxed">
                  Visit Contact Us for updates about approved public contact options.
                </p>
              </div>
              <Button
                to="/contact-us"
                variant="primary"
                size="md"
                className="!bg-petrol-teal !text-white hover:!bg-dark-background"
              >
                Contact Us
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
