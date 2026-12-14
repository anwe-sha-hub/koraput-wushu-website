import { Button } from '../common/Button.jsx';
import { Container } from '../common/Container.jsx';
import { Reveal } from '../common/Reveal.jsx';

export function ContactCtaSection() {
  return (
    <section id="contact" className="bg-terracotta py-16 text-on-secondary md:py-24">
      <Container>
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="mb-2 text-xs font-semibold tracking-widest text-dark-background/85 uppercase">
                Connect With KDWA
              </p>
              <h2 className="font-display text-3xl text-dark-background sm:text-4xl">
                Questions About Training, Events, or Affiliation?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-dark-background/90">
                Reach out to the Koraput District Wushu Association for official enquiries, dojo
                guidance, or upcoming district schedules.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                to="/contact-us"
                variant="primary"
                size="lg"
                className="!bg-petrol-teal !text-white hover:!bg-dark-background"
              >
                <span>Contact Us</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Button>
              <Button
                to="/faqs"
                variant="secondary"
                size="lg"
                className="!border-dark-background !text-dark-background hover:!bg-dark-background hover:!text-white"
              >
                <span>Read FAQs</span>
              </Button>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
