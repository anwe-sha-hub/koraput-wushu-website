import { ILLUSTRATIVE_MEDIA } from '../../assets/illustrativeMedia.js';
import { normalizeMediaAsset } from '../../api/mediaService.js';
import { Container } from '../common/Container.jsx';
import { Reveal } from '../common/Reveal.jsx';
import { MediaFrame } from '../media/MediaFrame.jsx';

export function DisciplineSection({
  discipline,
  surface = 'default',
  mediaPosition = 'right',
  mediaOverride,
}) {
  const bgClass = surface === 'container' ? 'bg-surface-container' : 'bg-surface';
  const isMediaLeft = mediaPosition === 'left';
  const mediaSource = discipline.media?.assetKey
    ? ILLUSTRATIVE_MEDIA[discipline.media.assetKey]
    : discipline.media?.imageUrl || discipline.media?.src;
  const media =
    mediaOverride ||
    normalizeMediaAsset(mediaSource, {
      altText: discipline.media?.altText,
      caption: discipline.media?.caption,
      credit: discipline.media?.credit,
      width: discipline.media?.width,
      height: discipline.media?.height,
      aspectRatio: discipline.media?.aspectRatio,
    });
  const hasMedia = Boolean(media.src);

  return (
    <section id={discipline.id} className={`${bgClass} scroll-mt-24 py-14 md:py-20`}>
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal
            className={`flex flex-col gap-5 ${hasMedia ? 'lg:col-span-7' : 'lg:col-span-12'} ${isMediaLeft && hasMedia ? 'lg:order-2' : ''}`}
          >
            <div>
              <span className="inline-block rounded-full bg-terracotta/15 px-3 py-1 text-xs font-semibold tracking-wider text-terracotta-deep uppercase dark:bg-turmeric-yellow/15 dark:text-turmeric-yellow">
                {discipline.englishSubtitle}
              </span>
              <h2 className="mt-3 font-display text-3xl text-on-surface sm:text-4xl">
                {discipline.name}
              </h2>
            </div>

            <p className="text-base leading-relaxed text-on-surface">{discipline.summary}</p>
            <p className="text-sm leading-relaxed text-on-surface-muted">{discipline.details}</p>

            <div className="mt-2 grid gap-4 sm:grid-cols-3">
              {discipline.highlights.map((item) => (
                <article
                  key={item.title}
                  className="flex flex-col gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated p-4 shadow-sm"
                >
                  <h3 className="font-display text-base text-on-surface">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-on-surface-muted">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </Reveal>

          {hasMedia && (
            <Reveal stagger={1} className={`lg:col-span-5 ${isMediaLeft ? 'lg:order-1' : ''}`}>
              <MediaFrame media={media} />
            </Reveal>
          )}
        </div>
      </Container>
    </section>
  );
}
