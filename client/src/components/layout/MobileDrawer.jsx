import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { VISITOR_ROUTES } from '../../utils/navigation.js';

export function MobileDrawer({ isOpen, onClose }) {
  const closeButtonRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    onClose();
  }, [location.pathname, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-dark-background/75 transition-opacity duration-200 lg:hidden ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        id="mobile-drawer"
        aria-label="Mobile Navigation"
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 bottom-0 z-50 flex w-80 max-w-[85vw] flex-col justify-between overflow-y-auto border-l border-white/15 bg-petrol-teal p-6 text-mineral-ivory transition-transform duration-200 lg:hidden ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-white/15 pb-4">
            <span className="font-headline text-xl text-white">Navigation</span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              tabIndex={isOpen ? 0 : -1}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-mineral-ivory transition-colors hover:border-turmeric-yellow hover:text-turmeric-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <nav className="flex flex-col gap-1" aria-label="Mobile Primary Navigation">
            {VISITOR_ROUTES.map((route) => (
              <NavLink
                key={route.path}
                to={route.path}
                end={route.path === '/'}
                tabIndex={isOpen ? 0 : -1}
                className={({ isActive }) =>
                  `rounded-sm px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow ${
                    isActive
                      ? 'bg-petrol-mid text-turmeric-yellow'
                      : 'text-mineral-ivory hover:bg-petrol-mid hover:text-turmeric-yellow'
                  }`
                }
              >
                {route.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/15 pt-4">
          <p className="text-xs text-mineral-ivory/80">
            Koraput District Wushu Association, Odisha
          </p>
        </div>
      </aside>
    </>
  );
}
