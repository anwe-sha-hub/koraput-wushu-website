import { useRevealOnScroll } from '../../hooks/useRevealOnScroll.js';

const STAGGER_CLASSES = {
  0: '',
  1: 'reveal-stagger-1',
  2: 'reveal-stagger-2',
  3: 'reveal-stagger-3',
  4: 'reveal-stagger-4',
};

export function Reveal({ children, stagger = 0, className = '' }) {
  const { ref, isVisible } = useRevealOnScroll();
  const staggerClass = STAGGER_CLASSES[stagger] || '';

  return (
    <div
      ref={ref}
      className={`reveal-up ${isVisible ? 'is-visible' : ''} ${staggerClass} ${className}`}
    >
      {children}
    </div>
  );
}
