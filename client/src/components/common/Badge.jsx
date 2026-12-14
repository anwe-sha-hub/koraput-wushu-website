const VARIANT_CLASSES = {
  official: 'bg-terracotta text-on-secondary',
  primary: 'bg-petrol-teal text-white dark:bg-turmeric-yellow dark:text-dark-background',
  neutral:
    'border border-border-subtle bg-surface-container text-on-surface-muted dark:bg-surface-elevated',
};

export function Badge({ variant = 'primary', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wider uppercase ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${className}`}
    >
      {children}
    </span>
  );
}
