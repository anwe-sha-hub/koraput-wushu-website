import { useEffect, useState } from 'react';
import { getContactChannelsList } from '../api/contactService.js';
import { ILLUSTRATIVE_MEDIA } from '../assets/illustrativeMedia.js';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function ContactUsPage() {
  useDocumentTitle('Contact Us');
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState({
    loadedKey: '',
    items: [],
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getContactChannelsList().then(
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
            error: 'Unable to load approved contact channels right now. Please try again.',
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
      <section className="overflow-hidden bg-surface pt-12 pb-12 md:pt-16 md:pb-16">
        <Container>
          <Reveal>
            <div className="grid items-stretch gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-center lg:col-span-7">
                <SectionHeader
                  as="h1"
                  eyebrow="Reach Out"
                  title="Contact Us"
                  subtitle="Find public contact options approved by the Koraput District Wushu Association."
                />
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-on-surface-muted">
                  The association has not published contact channels or an enquiry submission
                  service on this website.
                </p>
              </div>

              <figure className="relative min-h-[280px] overflow-hidden rounded-2xl border border-border-subtle bg-dark-background lg:col-span-5 lg:min-h-[360px]">
                <img
                  src={ILLUSTRATIVE_MEDIA.taoluWeaponsRack}
                  alt="Illustrative display of traditional Wushu weapons"
                  loading="eager"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-dark-background/80 via-dark-background/10 to-transparent"
                  aria-hidden="true"
                />
                <figcaption className="absolute right-4 bottom-4 left-4 rounded-xl border border-turmeric-yellow/30 bg-dark-background/75 px-4 py-3 text-xs leading-relaxed text-mineral-ivory/90 backdrop-blur-sm">
                  Illustrative Wushu equipment, not association event photography.
                </figcaption>
              </figure>
            </div>
          </Reveal>
        </Container>
      </section>

      <section
        className="bg-surface-container py-12 md:py-16"
        aria-labelledby="contact-information"
      >
        <Container>
          {isLoading && <LoadingState message="Loading verified contact channels..." />}

          {!isLoading && state.error && (
            <ErrorState
              title="Unable to load contact channels"
              description={state.error}
              onRetry={() => setRetryCount((count) => count + 1)}
            />
          )}

          {!isLoading && !state.error && (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Reveal>
                  <p className="text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
                    Contact Information
                  </p>
                  <h2
                    id="contact-information"
                    className="mt-2 font-display text-3xl text-on-surface sm:text-4xl"
                  >
                    Verified channels
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-on-surface-muted">
                    Only public contact options approved by the association are shown here.
                  </p>

                  <div className="mt-6">
                    <EmptyState
                      title="No verified contact channels published"
                      description="There are no approved public contact channels to display."
                      icon="verified_user"
                      action={
                        <div className="flex flex-wrap justify-center gap-3">
                          <Button to="/faqs" variant="secondary" size="sm">
                            FAQs
                          </Button>
                          <Button to="/dojos" variant="ghost" size="sm">
                            Explore Dojos
                          </Button>
                        </div>
                      }
                    />
                  </div>
                </Reveal>
              </div>

              <div className="lg:col-span-7">
                <Reveal stagger={1}>
                  <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm">
                    <div className="border-b border-border-subtle px-6 py-5 md:px-8">
                      <p className="text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
                        Visitor Enquiry
                      </p>
                      <h2 className="mt-1 font-display text-2xl text-on-surface sm:text-3xl">
                        Prepare a message
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-on-surface-muted">
                        Enquiries are not yet available. This form is displayed for the completed
                        visitor experience and cannot submit until backend integration is enabled.
                      </p>
                    </div>

                    <fieldset disabled className="space-y-5 px-6 py-6 md:px-8 md:py-8">
                      <legend className="sr-only">Visitor enquiry form unavailable</legend>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
                          Name
                          <input
                            type="text"
                            autoComplete="name"
                            placeholder="Your name"
                            className="rounded-xl border border-border-subtle bg-surface px-4 py-3 text-sm font-normal text-on-surface placeholder:text-on-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
                          />
                        </label>
                        <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
                          Email
                          <input
                            type="email"
                            autoComplete="email"
                            placeholder="Email address"
                            className="rounded-xl border border-border-subtle bg-surface px-4 py-3 text-sm font-normal text-on-surface placeholder:text-on-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
                          />
                        </label>
                        <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
                          Phone{' '}
                          <span className="font-normal text-on-surface-muted">(optional)</span>
                          <input
                            type="tel"
                            autoComplete="tel"
                            placeholder="Phone number"
                            className="rounded-xl border border-border-subtle bg-surface px-4 py-3 text-sm font-normal text-on-surface placeholder:text-on-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
                          />
                        </label>
                        <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
                          Subject{' '}
                          <span className="font-normal text-on-surface-muted">(optional)</span>
                          <input
                            type="text"
                            placeholder="How can we help?"
                            className="rounded-xl border border-border-subtle bg-surface px-4 py-3 text-sm font-normal text-on-surface placeholder:text-on-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
                          />
                        </label>
                      </div>

                      <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
                        Message
                        <textarea
                          rows="5"
                          placeholder="Write your enquiry"
                          className="resize-y rounded-xl border border-border-subtle bg-surface px-4 py-3 text-sm font-normal text-on-surface placeholder:text-on-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
                        />
                      </label>

                      <label className="flex items-start gap-3 text-sm leading-relaxed text-on-surface-muted">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded border-border-subtle text-petrol-teal disabled:cursor-not-allowed"
                        />
                        <span>I consent to being contacted about this enquiry.</span>
                      </label>

                      <div className="flex flex-col items-start gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <p
                          role="status"
                          className="text-xs font-semibold text-terracotta-deep dark:text-turmeric-yellow"
                        >
                          Enquiries are unavailable until backend integration.
                        </p>
                        <Button
                          type="submit"
                          variant="primary"
                          size="md"
                          disabled
                          className="w-full sm:w-auto"
                        >
                          Submit Enquiry
                          <span
                            className="material-symbols-outlined text-[18px]"
                            aria-hidden="true"
                          >
                            send
                          </span>
                        </Button>
                      </div>
                    </fieldset>
                  </div>
                </Reveal>
              </div>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
