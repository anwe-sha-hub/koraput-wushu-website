import { useEffect, useRef, useState } from 'react';

function shouldSkipRevealAnimation() {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  if (window.innerWidth < 768) return true;
  return !('IntersectionObserver' in window);
}

export function useRevealOnScroll(options = { threshold: 0.12 }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(shouldSkipRevealAnimation);

  useEffect(() => {
    if (isVisible) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      }
    }, options);

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible, options]);

  return { ref, isVisible };
}
