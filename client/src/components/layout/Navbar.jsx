import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme.js';
import { ASSOCIATION_DROPDOWN_ITEMS, TOP_LEVEL_NAV_ITEMS } from '../../utils/navigation.js';
import { ShareButton } from './ShareButton.jsx';

export function Navbar({ isDrawerOpen, onOpenDrawer, drawerTriggerRef }) {
  const { isDark, toggleTheme } = useTheme();
  const [openDropdownPath, setOpenDropdownPath] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const assocOpen = openDropdownPath === location.pathname;

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdownPath(null);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpenDropdownPath(null);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isAssociationActive = ASSOCIATION_DROPDOWN_ITEMS.some(
    (item) => item.path === location.pathname
  );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b border-white/10 transition-colors duration-200 ${
        scrolled
          ? 'bg-dark-background/95 shadow-lg backdrop-blur-sm'
          : 'bg-dark-background/90 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1360px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-5 md:px-8">
        <Link
          to="/"
          className="group flex min-w-0 items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow sm:shrink-0 sm:gap-3"
        >
          <svg className="h-10 w-10 shrink-0" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <circle cx="24" cy="24" r="22" stroke="#E3B95B" strokeWidth="2" fill="#123F43" />
            <path d="M24 8L34 18L24 40L14 18L24 8Z" fill="#C66A4A" />
            <circle cx="24" cy="20" r="4.5" fill="#F1EEE6" />
            <path
              d="M16 32C19 29.5 29 29.5 32 32"
              stroke="#E3B95B"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-headline text-xs leading-tight font-semibold text-white transition-colors group-hover:text-turmeric-yellow sm:text-base">
              Koraput District Wushu
            </span>
            <span className="truncate text-[9px] font-semibold tracking-normal text-turmeric-tint uppercase sm:text-xs sm:tracking-wider">
              Association &bull; Odisha
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `rounded-sm px-1 py-1 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow ${
                isActive ? 'text-turmeric-yellow' : 'text-mineral-ivory hover:text-turmeric-yellow'
              }`
            }
          >
            Home
          </NavLink>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() =>
                setOpenDropdownPath((prev) =>
                  prev === location.pathname ? null : location.pathname
                )
              }
              aria-expanded={assocOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 rounded-sm px-1 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow ${
                isAssociationActive
                  ? 'text-turmeric-yellow'
                  : 'text-mineral-ivory hover:text-turmeric-yellow'
              }`}
            >
              <span>Association</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {assocOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {assocOpen && (
              <div
                role="menu"
                className="absolute top-full left-0 z-50 mt-2 flex w-56 flex-col gap-1 rounded-md border border-white/15 bg-petrol-teal p-2 shadow-xl"
              >
                {ASSOCIATION_DROPDOWN_ITEMS.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    role="menuitem"
                    onClick={() => setOpenDropdownPath(null)}
                    className={({ isActive }) =>
                      `rounded-sm px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow ${
                        isActive
                          ? 'bg-petrol-mid font-semibold text-turmeric-yellow'
                          : 'text-mineral-ivory hover:bg-petrol-mid hover:text-turmeric-yellow'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {TOP_LEVEL_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-sm px-1 py-1 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow ${
                  isActive
                    ? 'text-turmeric-yellow'
                    : 'text-mineral-ivory hover:text-turmeric-yellow'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-pressed={isDark}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-petrol-teal text-white transition-colors hover:border-turmeric-yellow hover:text-turmeric-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <ShareButton />

          <button
            ref={drawerTriggerRef}
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open navigation menu"
            aria-controls="mobile-drawer"
            aria-expanded={isDrawerOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-petrol-teal text-white transition-colors hover:border-turmeric-yellow hover:text-turmeric-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow lg:hidden"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              menu
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
