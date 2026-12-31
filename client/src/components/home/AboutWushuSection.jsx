import { Link } from 'react-router-dom';
import { getVisitorIllustration } from '../../api/visitorIllustrationData.js';
import { Button } from '../common/Button.jsx';
import { Container } from '../common/Container.jsx';
import { Reveal } from '../common/Reveal.jsx';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { MediaFrame } from '../media/MediaFrame.jsx';

const DISCIPLINE_ILLUSTRATIONS = {
  taolu: 'taoluForms',
  sanda: 'sandaPractice',
};

export function AboutWushuSection({ disciplines = [] }) {
  return (
    <section id="about-wushu" className="bg-surface-container py-16 md:py-24">
      <Container>
        <Reveal>
          <SectionHeader
            eyebrow="Disciplines"
            title="About Wushu"
            subtitle="Wushu encompasses two primary competitive disciplines: choreographed forms (Taolu) and sport sparring (Sanda)."
            action={
              <Button to="/about-wushu" variant="secondary" size="sm">
                <span>Explore Wushu</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Button>
            }
          />
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {disciplines.map((item, idx) => {
            const illustrationKey = DISCIPLINE_ILLUSTRATIONS[item.id];
            const illustrativeMedia = illustrationKey
              ? getVisitorIllustration(illustrationKey)
              : null;

            return (
              <Reveal key={item.id} stagger={idx + 1}>
                <Link
                  to={item.anchor}
                  className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-2xl border border-border-subtle bg-petrol-teal p-7 text-mineral-ivory shadow-sm transition-shadow hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow md:p-8"
                >
                  {illustrativeMedia?.src && (
                    <MediaFrame
                      media={illustrativeMedia}
                      decorative
                      className="absolute inset-0 rounded-none border-0 shadow-none"
                      frameClassName="absolute inset-0 h-full w-full"
                      imageClassName="img-zoom-target pointer-events-none opacity-45 transition-transform duration-500"
                    />
                  )}
                  <div
                    className={`pointer-events-none absolute inset-0 transition-transform duration-500 ${
                      illustrativeMedia?.src
                        ? 'bg-[radial-gradient(circle_at_top_right,_rgba(227,185,91,0.22),_transparent_55%),linear-gradient(180deg,_rgba(16,31,34,0.35)_0%,_rgba(16,31,34,0.88)_68%,_#101F22_100%)]'
                        : idx === 0
                          ? 'img-zoom-target bg-[radial-gradient(circle_at_top_right,_rgba(227,185,91,0.28),_transparent_55%),linear-gradient(145deg,_#123F43_0%,_#101F22_100%)]'
                          : 'img-zoom-target bg-[radial-gradient(circle_at_top_right,_rgba(198,106,74,0.32),_transparent_55%),linear-gradient(145deg,_#224D51_0%,_#101F22_100%)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex flex-col gap-3">
                    <span className="w-fit rounded-full border border-turmeric-yellow/40 bg-dark-background/55 px-3 py-1 text-xs font-semibold tracking-wider text-turmeric-yellow uppercase">
                      {item.englishLabel}
                    </span>
                    <h3 className="font-display text-3xl text-white transition-colors group-hover:text-turmeric-yellow">
                      {item.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-mineral-ivory/90">{item.summary}</p>

                    <div className="discipline-extra">
                      <div>
                        <ul className="mt-3 space-y-1.5 border-t border-white/15 pt-3 text-xs text-mineral-ivory/85">
                          {item.focusPoints.map((point) => (
                            <li key={point} className="flex items-center gap-2">
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
                                aria-hidden="true"
                              />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
