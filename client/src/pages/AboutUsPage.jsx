import { getAssociationProfile } from '../api/associationService.js';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function AboutUsPage() {
  useDocumentTitle('About Us');
  const profile = getAssociationProfile();

  const organizationalRows = [
    { label: 'Official Name', value: profile.associationName },
    { label: 'District & State', value: `${profile.district}, ${profile.state}` },
    { label: 'Registration Number', value: profile.registrationNumber },
    { label: 'Established Year', value: profile.establishedYear },
    { label: 'Affiliation Details', value: profile.affiliationDetails },
    { label: 'Office Address', value: profile.officeAddress },
    { label: 'Public Email', value: profile.contactEmail },
    { label: 'Public Phone', value: profile.contactPhone },
  ];

  return (
    <>
      <section className="bg-surface py-14 md:py-20">
        <Container>
          <Reveal>
            <SectionHeader
              as="h1"
              eyebrow="The Association"
              title="About Us"
              subtitle={profile.aboutDescription}
              action={
                <div className="flex flex-wrap gap-3">
                  <Button to="/members" variant="primary">
                    <span>Association Members</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Button>
                  <Button to="/contact-us" variant="secondary">
                    <span>Contact Us</span>
                  </Button>
                </div>
              }
            />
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
                  Verified Association Details
                </h2>
                <p className="mt-2 text-xs text-on-surface-muted">
                  Unverified fields remain marked &ldquo;To be confirmed&rdquo; until officially
                  approved by the association.
                </p>

                <dl className="mt-5 divide-y divide-border-subtle text-sm">
                  {organizationalRows.map((row) => {
                    const isPending = row.value === 'To be confirmed';
                    return (
                      <div
                        key={row.label}
                        className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center sm:gap-4"
                      >
                        <dt className="text-on-surface-muted">{row.label}</dt>
                        <dd
                          className={
                            isPending
                              ? 'font-medium text-on-surface-muted italic'
                              : 'font-semibold text-on-surface'
                          }
                        >
                          {row.value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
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
  );
}
