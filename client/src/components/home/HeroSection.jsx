import { normalizeMediaAsset } from '../../api/mediaService.js';
import { VISITOR_ILLUSTRATIONS } from '../../api/visitorIllustrationData.js';
import { Button } from '../common/Button.jsx';
import { Container } from '../common/Container.jsx';
import { ResponsiveImage } from '../media/ResponsiveImage.jsx';

const heroMedia = normalizeMediaAsset(VISITOR_ILLUSTRATIONS.homeHero);

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative -mt-20 flex min-h-[760px] items-end overflow-hidden bg-dark-background pt-32 pb-12 text-white md:pb-16 lg:min-h-screen"
    >
      {/* Atmospheric Eastern Ghats backdrop with subtle desktop zoom */}
      <div className="hero-zoom-slow pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(227,185,91,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(198,106,74,0.22),_transparent_50%),linear-gradient(160deg,_#101F22_0%,_#123F43_52%,_#101F22_100%)]"
          aria-hidden="true"
        />
        <ResponsiveImage
          media={heroMedia}
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0"
          imageClassName="opacity-65"
        />
        <span className="absolute top-24 right-4 rounded-full border border-white/15 bg-dark-background/65 px-3 py-1 text-[10px] font-semibold tracking-wider text-mineral-ivory/85 uppercase sm:right-8">
          Illustrative artwork &bull; not an association photo
        </span>
        <svg
          className="absolute inset-x-0 bottom-0 h-64 w-full text-dark-background/60 md:h-80"
          aria-hidden="true"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <path d="M0,256L90,229.3C180,203,360,149,540,154.7C720,160,900,224,1080,229.3C1260,235,1350,181,1440,160L1440,320L0,320Z" />
          <path
            d="M0,288L120,261.3C240,235,480,181,720,186.7C960,192,1200,256,1320,277.3L1440,299L1440,320L0,320Z"
            className="text-dark-background/85"
          />
        </svg>
      </div>

      {/* Editorial contrast overlays */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-background/95 via-petrol-teal/45 to-dark-background/30"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-dark-background/90 via-dark-background/45 to-transparent"
        aria-hidden="true"
      />

      <Container className="relative z-10">
        <div className="flex max-w-4xl flex-col gap-6">
          <h1 className="hero-stagger hero-stagger-1 font-display text-4xl leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            <span className="block">THE SPIRIT OF KORAPUT.</span>
            <span className="mt-1 block text-turmeric-tint">THE STRENGTH OF WUSHU.</span>
          </h1>

          <div className="hero-stagger hero-stagger-2 flex items-center gap-3" aria-hidden="true">
            <span className="h-0.5 w-14 rounded-full bg-terracotta" />
            <span className="h-2 w-2 rounded-full bg-turmeric-yellow" />
          </div>

          <p className="hero-stagger hero-stagger-3 max-w-2xl text-base leading-relaxed text-mineral-ivory/95 sm:text-lg">
            Explore Wushu disciplines, official association updates, events, and public information
            for Koraput district.
          </p>

          <div className="hero-stagger hero-stagger-4 flex flex-wrap items-center gap-4 pt-1">
            <Button to="/about-wushu" variant="primary" size="lg">
              <span>EXPLORE WUSHU</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </Button>
            <Button
              to="/about-us"
              variant="secondary"
              size="lg"
              className="!border-turmeric-yellow !bg-petrol-teal/75 !text-white hover:!bg-turmeric-yellow hover:!text-dark-background"
            >
              <span>DISCOVER</span>
            </Button>
          </div>
        </div>

        <div className="hero-stagger hero-stagger-4 mt-14 flex items-center justify-between border-t border-turmeric-yellow/20 pt-4">
          <a
            href="#about-us"
            className="inline-flex items-center gap-2 rounded-sm text-xs font-semibold tracking-wider text-mineral-ivory/85 uppercase transition-colors hover:text-turmeric-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              south
            </span>
            <span>Scroll to explore</span>
          </a>
          <span className="hidden text-xs font-semibold tracking-wider text-turmeric-tint uppercase sm:inline">
            Taolu &bull; Sanda
          </span>
        </div>
      </Container>
    </section>
  );
}
