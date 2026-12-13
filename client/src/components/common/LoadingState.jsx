export function LoadingState({ message = 'Loading content...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border-subtle bg-surface-elevated px-6 py-12 text-center"
    >
      <span
        className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-on-surface-muted">{message}</p>
    </div>
  );
}
