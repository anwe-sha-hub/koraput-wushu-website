import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary:
    'bg-terracotta text-on-secondary hover:bg-terracotta-deep hover:text-white active:scale-[0.98]',
  secondary:
    'border border-petrol-teal bg-transparent text-petrol-teal hover:bg-petrol-teal hover:text-white dark:border-turmeric-yellow dark:text-turmeric-yellow dark:hover:bg-turmeric-yellow dark:hover:text-dark-background',
  ghost:
    'bg-transparent text-on-surface hover:bg-surface-container dark:hover:bg-surface-container',
};

const SIZE_CLASSES = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-7 py-3.5 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow disabled:pointer-events-none disabled:opacity-50';
  const combinedClasses = `${baseClasses} ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={combinedClasses} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={combinedClasses} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={combinedClasses} {...props}>
      {children}
    </button>
  );
}
