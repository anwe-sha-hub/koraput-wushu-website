export function MemberCard({ member }) {
  const { fullName, designation, profilePhoto, shortBio, publicEmail, publicPhone } = member;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm transition-shadow hover:shadow-md">
      <div className="aspect-[4/3] w-full overflow-hidden bg-surface-container">
        {profilePhoto ? (
          <img
            src={profilePhoto}
            alt={fullName}
            loading="lazy"
            className="h-full w-full object-cover object-top"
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

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div>
          <span className="inline-block rounded-full bg-terracotta/15 px-3 py-1 text-xs font-semibold tracking-wider text-terracotta-deep uppercase dark:bg-turmeric-yellow/15 dark:text-turmeric-yellow">
            {designation}
          </span>
          <h2 className="mt-2 font-display text-xl text-on-surface">{fullName}</h2>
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
