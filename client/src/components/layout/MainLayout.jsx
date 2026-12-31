import { useCallback, useRef, useState } from 'react';
import { Footer } from './Footer.jsx';
import { MobileDrawer } from './MobileDrawer.jsx';
import { Navbar } from './Navbar.jsx';

export function MainLayout({ children }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const isDrawerOpenRef = useRef(false);
  const drawerTriggerRef = useRef(null);

  const openDrawer = useCallback(() => {
    isDrawerOpenRef.current = true;
    setIsDrawerOpen(true);
  }, []);
  const closeDrawer = useCallback(() => {
    if (!isDrawerOpenRef.current) return;

    isDrawerOpenRef.current = false;
    drawerTriggerRef.current?.focus();
    setIsDrawerOpen(false);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-turmeric-yellow focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-dark-background"
      >
        Skip to main content
      </a>

      <Navbar
        isDrawerOpen={isDrawerOpen}
        onOpenDrawer={openDrawer}
        drawerTriggerRef={drawerTriggerRef}
      />
      <MobileDrawer isOpen={isDrawerOpen} onClose={closeDrawer} />

      <main id="main-content" className="flex-1 pt-20">
        {children}
      </main>

      <Footer />
    </div>
  );
}
