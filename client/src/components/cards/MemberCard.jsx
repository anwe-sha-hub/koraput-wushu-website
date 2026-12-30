import { normalizeMediaAsset } from '../../api/mediaService.js';
import { ResponsiveImage } from '../media/ResponsiveImage.jsx';

export function MemberCard({ member, featured = false }) {
  const { fullName, designation, profilePhoto, shortBio, publicEmail, publicPhone, isDemo } =
    member;
  const profileMedia = normalizeMediaAsset(profilePhoto, {
    altText: fullName,
    width: 1200,
    height: 900,
    aspectRatio: '4 / 3',
  });

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm transition-shadow hover:shadow-md ${
        featured ? 'md:grid md:grid-cols-[minmax(16rem,0.9fr)_1.1fr]' : ''
      }`}
    >
      <div
        className={`aspect-[4/3] w-full overflow-hidden bg-surface-container ${
          featured ? 'md:aspect-auto md:min-h-80' : ''
        }`}
      >
        {profileMedia.src ? (
          <ResponsiveImage
            media={profileMedia}
            className="h-full w-full"
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
            imageClassName="object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-petrol-teal/10 dark:bg-petrol-teal/40">
            <span
              className="material-symbols-outlined text-[48px] text-petrol-teal dark:text-turmeric-yellow"
              aria-hidden="true"
            >
              person
            </span>
          </div>
        )}
      </div>

      <div
        className={`flex flex-1 flex-col gap-3 p-6 ${featured ? 'justify-center p-8 md:p-10' : ''}`}
      >
        <div>
          {isDemo && (
            <span className="inline-block rounded-full bg-border-subtle px-3 py-1 text-xs font-semibold tracking-wider text-on-surface-muted uppercase dark:text-on-surface/60">
              Demo
            </span>
          )}
          <span className="inline-block rounded-full bg-terracotta/15 px-3 py-1 text-xs font-semibold tracking-wider text-terracotta-deep uppercase dark:bg-turmeric-yellow/15 dark:text-turmeric-yellow">
            {designation}
          </span>
          <h2
            className={`mt-2 font-display text-on-surface ${featured ? 'text-2xl md:text-3xl' : 'text-xl'}`}
          >
            {fullName}
          </h2>
        </div>

        {shortBio && <p className="text-sm leading-relaxed text-on-surface-muted">{shortBio}</p>}

        {(publicEmail || publicPhone) && (
          <dl className="mt-auto space-y-1 border-t border-border-subtle pt-3 text-xs text-on-surface-muted">
            {publicEmail && (
              <div className="flex items-center gap-2">
                <dt className="sr-only">Email</dt>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  mail
                </span>
                <dd className="truncate">{publicEmail}</dd>
              </div>
            )}
            {publicPhone && (
              <div className="flex items-center gap-2">
                <dt className="sr-only">Phone</dt>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  call
                </span>
                <dd>{publicPhone}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </article>
  );
}
