import { formatDisplayDate } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';
import { MediaPlaceholder } from '../common/MediaPlaceholder.jsx';

function getResultBadgeVariant(resultOrMedal) {
  if (['Gold', 'Silver', 'Bronze'].includes(resultOrMedal)) return 'official';
  return 'primary';
}

export function AchievementCard({ achievement }) {
  const {
    achievementTitle,
    competitionName,
    competitionLevel,
    competitionDate,
    venue,
    discipline,
    ageOrWeightCategory,
    resultOrMedal,
    photo,
    description,
    representingAssociation,
    districtAttribution,
    isDemo,
  } = achievement;

  const dateLabel = formatDisplayDate(competitionDate);
  const venueLabel = venue?.trim() || '';

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm">
      {photo && (
        <MediaPlaceholder
          src={photo}
          alt={achievementTitle || competitionName}
          label={competitionLevel || 'Achievement'}
          caption={isDemo ? '' : 'Official event photograph'}
          icon="emoji_events"
          className="rounded-none border-0 border-b shadow-none"
        />
      )}

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant={getResultBadgeVariant(resultOrMedal)}>{resultOrMedal}</Badge>
          <div className="flex flex-wrap items-center gap-2">
            {competitionLevel && <Badge variant="neutral">{competitionLevel}</Badge>}
            {!isDemo && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-petrol-teal dark:text-turmeric-yellow">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  verified
                </span>
                <span>Verified</span>
              </span>
            )}
          </div>
        </div>

        <h2 className="font-display text-xl break-words text-on-surface">{achievementTitle}</h2>

        <p className="text-sm font-medium break-words text-on-surface">{competitionName}</p>

        {(representingAssociation || districtAttribution) && (
          <p className="text-xs font-semibold tracking-wide text-terracotta-deep break-words dark:text-turmeric-yellow">
            {representingAssociation || `District: ${districtAttribution}`}
          </p>
        )}

        {description && (
          <p className="text-sm leading-relaxed break-words text-on-surface-muted">{description}</p>
        )}

        {(dateLabel || venueLabel || discipline || ageOrWeightCategory) && (
          <dl className="mt-auto space-y-2 border-t border-border-subtle pt-4 text-xs text-on-surface-muted">
            {dateLabel && (
              <div className="flex min-w-0 items-start gap-2">
                <dt className="sr-only">Competition date</dt>
                <span className="material-symbols-outlined shrink-0 text-[16px]" aria-hidden="true">
                  event
                </span>
                <dd className="min-w-0 break-words">{dateLabel}</dd>
              </div>
            )}
            {venueLabel && (
              <div className="flex min-w-0 items-start gap-2">
                <dt className="sr-only">Venue</dt>
                <span className="material-symbols-outlined shrink-0 text-[16px]" aria-hidden="true">
                  location_on
                </span>
                <dd className="min-w-0 break-words">{venueLabel}</dd>
              </div>
            )}
            {(discipline || ageOrWeightCategory) && (
              <div className="flex min-w-0 items-start gap-2">
                <dt className="sr-only">Discipline and category</dt>
                <span className="material-symbols-outlined shrink-0 text-[16px]" aria-hidden="true">
                  sports_martial_arts
                </span>
                <dd className="min-w-0 break-words">
                  {[discipline, ageOrWeightCategory].filter(Boolean).join(' • ')}
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </article>
  );
}
