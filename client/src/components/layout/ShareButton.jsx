import { useEffect, useState } from 'react';

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'absolute';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(textarea);
  return copied;
}

export function ShareButton({ variant = 'icon', className = '' }) {
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(''), 2600);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function handleShare() {
    const shareUrl = window.location.href;
    const shareData = {
      title: 'Koraput District Wushu Association',
      text: 'Explore the official website of Koraput District Wushu Association, Odisha.',
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        setFeedback('Website link shared.');
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    try {
      const copied = await copyToClipboard(shareUrl);
      setFeedback(copied ? 'Website link copied to clipboard.' : 'Unable to copy link.');
    } catch {
      setFeedback('Unable to copy link.');
    }
  }

  return (
    <>
      {variant === 'pill' ? (
        <button
          type="button"
          onClick={handleShare}
          aria-label="Share this website"
          className={`inline-flex items-center gap-2 rounded-full border border-turmeric-yellow/50 px-4 py-2 text-sm font-semibold text-mineral-ivory transition-colors hover:border-turmeric-yellow hover:text-turmeric-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow ${className}`}
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            share
          </span>
          <span>Share Website</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleShare}
          aria-label="Share this website"
          className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-petrol-teal text-white transition-colors hover:border-turmeric-yellow hover:text-turmeric-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow ${className}`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            share
          </span>
        </button>
      )}

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-full border border-turmeric-yellow/40 bg-petrol-teal px-4 py-2.5 text-sm font-medium text-mineral-ivory shadow-lg"
        >
          <span
            className="material-symbols-outlined text-[18px] text-turmeric-yellow"
            aria-hidden="true"
          >
            check_circle
          </span>
          <span>{feedback}</span>
        </div>
      )}
    </>
  );
}
