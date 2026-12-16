import { getVisitorIllustration } from '../../api/visitorIllustrationData.js';
import { Button } from '../common/Button.jsx';
import { Container } from '../common/Container.jsx';
import { Reveal } from '../common/Reveal.jsx';
import { MediaFrame } from '../media/MediaFrame.jsx';

export function AssociationIntroSection() {
  const regionalMedia = getVisitorIllustration('koraputHills');

  return (
    <section id="about-us" className="bg-surface py-16 md:py-24">
      <Container>
        <Reveal>
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="max-w-3xl lg:col-span-7">
              <p className="mb-3 text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
                The Association
              </p>
              <h2 className="font-display text-3xl leading-tight text-on-surface sm:text-4xl">
                Public Information for Wushu in Koraput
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
            </div>
            <div className="lg:col-span-5">
              <MediaFrame media={regionalMedia} />
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
