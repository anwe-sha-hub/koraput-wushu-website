import { Link } from 'react-router-dom';
import { VISITOR_ROUTES } from '../../utils/navigation.js';
import { Container } from '../common/Container.jsx';
import { ShareButton } from './ShareButton.jsx';
import { isDemoModeEnabled } from '../../api/demo';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  function scrollToTop() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  return (
    <footer className="border-t border-white/15 bg-dark-background py-12 text-mineral-ivory">
      <Container>
        <div className="grid gap-10 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-5">
            <Link
              to="/"
              className="flex w-fit items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
            >
              <svg className="h-9 w-9 shrink-0" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <circle cx="24" cy="24" r="22" stroke="#E3B95B" strokeWidth="2" fill="#123F43" />
                <path d="M24 8L34 18L24 40L14 18L24 8Z" fill="#C66A4A" />
                <circle cx="24" cy="20" r="4.5" fill="#F1EEE6" />
              </svg>
              <div>
                <p className="font-headline text-lg text-white">Koraput District Wushu</p>
                <p className="text-xs font-semibold tracking-wider text-turmeric-tint uppercase">
                  Association &bull; Odisha, India
                </p>
              </div>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-mineral-ivory/80">
              Official public information portal for the Koraput District Wushu Association.
              Official details and records are published as verified.
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-mineral-ivory/65">
              Illustrative images; not official association photographs.
            </p>
            <div className="pt-1">
              <ShareButton variant="pill" />
            </div>
          </div>

          <div className="md:col-span-7">
            <h2 className="mb-4 font-sans text-xs font-semibold tracking-wider text-turmeric-yellow uppercase">
              Explore
            </h2>
            <nav
              aria-label="Footer Navigation"
              className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3"
            >
              {VISITOR_ROUTES.map((route) => (
                <Link
                  key={route.path}
                  to={route.path}
                  className="w-fit rounded-sm text-sm text-mineral-ivory/90 transition-colors hover:text-turmeric-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
                >
                  {route.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-mineral-ivory/75 sm:flex-row sm:items-center">
          <p>&copy; {CURRENT_YEAR} Koraput District Wushu Association.</p>
          {isDemoModeEnabled() && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-turmeric-yellow/40 px-3 py-1 font-semibold text-turmeric-yellow bg-turmeric-yellow/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                info
              </span>
              Demo preview · sample content
            </span>
          )}
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-semibold text-mineral-ivory transition-colors hover:border-turmeric-yellow hover:text-turmeric-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
          >
            <span>Back to top</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              north
            </span>
          </button>
        </div>
      </Container>
    </footer>
  );
}
