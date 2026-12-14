import { Button } from '../common/Button.jsx';
import { Container } from '../common/Container.jsx';
import { Reveal } from '../common/Reveal.jsx';

export function AssociationIntroSection() {
  return (
    <section id="about-us" className="bg-surface py-16 md:py-24">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <p className="mb-3 text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
              The Association
            </p>
            <h2 className="font-display text-3xl leading-tight text-on-surface sm:text-4xl">
              Building a Structured Home for Wushu in Koraput
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-on-surface-muted">
              The Koraput District Wushu Association serves as the district&apos;s public platform
              for sharing verified updates, upcoming events, training locations, and official
              recognition records with athletes, parents, coaches, and supporters.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button to="/about-us" variant="primary">
                <span>About Us</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Button>
              <Button to="/members" variant="secondary">
                <span>Association Members</span>
              </Button>
            </div>
          </Reveal>

          <Reveal stagger={1} className="lg:col-span-5">
            <div className="rounded-2xl border border-border-subtle bg-surface-elevated p-6 shadow-sm md:p-8">
              <p className="text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
                Official Profile Status
              </p>
              <dl className="mt-4 divide-y divide-border-subtle text-sm">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-on-surface-muted">District &amp; State</dt>
                  <dd className="font-semibold text-on-surface">Koraput, Odisha</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-on-surface-muted">Registration Details</dt>
                  <dd className="font-medium text-on-surface-muted">To be confirmed</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-on-surface-muted">Office-Bearers Directory</dt>
                  <dd className="font-medium text-on-surface-muted">To be confirmed</dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
