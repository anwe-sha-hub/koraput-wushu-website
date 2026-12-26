import { useEffect, useState } from 'react';
import { getContactChannelsList } from '../api/contactService.js';
import { getVisitorIllustration } from '../api/visitorIllustrationData.js';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { MediaFrame } from '../components/media/MediaFrame.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function ContactUsPage() {
  useDocumentTitle('Contact Us');
  const regionalMedia = getVisitorIllustration('koraputWaterfall');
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
                  subtitle="Find public contact options and visitor information."
                />
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-on-surface-muted">
                  Public contact channels are listed below when available.
                </p>
              </div>

              <aside className="relative isolate min-h-[280px] overflow-hidden rounded-2xl border border-petrol-teal/20 bg-dark-background lg:col-span-5 lg:min-h-[360px]">
                <div
                  className="absolute inset-0 bg-[radial-gradient(circle_at_78%_22%,_rgba(227,185,91,0.22),_transparent_34%),radial-gradient(circle_at_18%_82%,_rgba(198,106,74,0.2),_transparent_38%),linear-gradient(145deg,_#123F43_0%,_#101F22_100%)]"
                  aria-hidden="true"
                />
                <MediaFrame
                  media={regionalMedia}
                  className="absolute inset-0 rounded-none border-0 shadow-none"
                  frameClassName="h-full min-h-[280px] w-full"
                  imageClassName="opacity-55"
                  captionClassName="hidden"
                  decorative={false}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-dark-background/90 via-dark-background/35 to-dark-background/15"
                  aria-hidden="true"
                />
                <div
                  className="absolute top-1/2 left-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-turmeric-yellow/15 sm:h-64 sm:w-64"
                  aria-hidden="true"
                />
                <div
                  className="absolute top-1/2 left-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-terracotta/25 sm:h-48 sm:w-48"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex min-h-[280px] flex-col justify-between p-6 sm:p-8 lg:min-h-[360px]">
                  <div className="flex flex-col items-center gap-5 py-5 text-center">
                    <span
                      className="material-symbols-outlined text-[56px] text-turmeric-yellow"
                      aria-hidden="true"
                    >
                      forum
                    </span>
                    <div className="max-w-xs">
                      <p className="font-display text-2xl text-white sm:text-3xl">Public contact</p>
                      <p className="mt-2 text-sm leading-relaxed text-mineral-ivory/80">
                        Only public contact channels are shown on this page.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2" aria-hidden="true">
                    <span className="h-px w-10 bg-terracotta" />
                    <span className="h-1.5 w-1.5 rounded-full bg-turmeric-yellow" />
                  </div>
                </div>
              </aside>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-surface py-12 md:py-16" aria-labelledby="koraput-map-heading">
        <Container>
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
                General reference location
              </p>
              <h2
                id="koraput-map-heading"
                className="mt-2 font-display text-3xl text-on-surface sm:text-4xl"
              >
                Koraput, Odisha
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-on-surface-muted">
                This map indicates the general Koraput town and district area only. It is not a
                verified association office address, dojo, or meeting location.
              </p>
              <Button
                href="https://www.google.com/maps/dir/?api=1&destination=Koraput%2C%20Odisha"
                variant="secondary"
                size="sm"
                className="mt-5"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open directions
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  open_in_new
                </span>
              </Button>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-container shadow-sm lg:col-span-8">
              <iframe
                title="Map of the general Koraput town and district reference area"
                src="https://maps.google.com/maps?q=Koraput%2C%20Odisha&z=11&output=embed"
                className="aspect-video min-h-64 w-full border-0 sm:min-h-80"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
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
                    Contact channels
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-on-surface-muted">
                    Public contact options and enquiry information.
                  </p>

                  <div className="mt-6">
                    {state.items.length > 0 ? (
                      <div className="grid gap-4 sm:grid-cols-2">
                        {state.items.map((channel) => (
                          <article
                            key={channel.channelId || channel.label}
                            className="rounded-2xl border border-border-subtle bg-surface-elevated p-5 shadow-sm"
                          >
                            <p className="text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
                              {channel.channelType}
                            </p>
                            <h3 className="mt-3 font-display text-lg text-on-surface">
                              {channel.label}
                            </h3>
                            <p className="mt-1 text-sm leading-relaxed text-on-surface-muted">
                              {channel.publicDescription}
                            </p>
                            <p className="mt-3 break-all text-sm font-semibold text-on-surface">
                              {channel.value}
                            </p>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        title="No verified contact channels published"
                        description="There are no approved public contact channels to display."
                        icon="verified_user"
                        eyebrow="Contact information"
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
                    )}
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
