import { Button } from '../common/Button.jsx';
import { Container } from '../common/Container.jsx';
import { Reveal } from '../common/Reveal.jsx';

export function AchievementsSection({ achievements = [] }) {
  return (
    <section id="achievements" className="bg-petrol-teal py-16 text-mineral-ivory md:py-24">
      <Container>
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="mb-2 text-xs font-semibold tracking-widest text-turmeric-yellow uppercase">
                Verified Honours
              </p>
              <h2 className="font-display text-3xl text-white sm:text-4xl">Achievements</h2>
              <p className="mt-3 text-base leading-relaxed text-mineral-ivory/85">
                Only verified association and athlete achievements are published here. Unconfirmed
                medal counts or historical claims are never displayed.
              </p>
            </div>
            <Button
              to="/achievements"
              variant="secondary"
              size="sm"
              className="!border-turmeric-yellow !text-turmeric-yellow hover:!bg-turmeric-yellow hover:!text-dark-background"
            >
              <span>View Achievements</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </Button>
          </div>
        </Reveal>

        <Reveal stagger={1} className="mt-10">
          {achievements.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((achievement) => (
                <article
                  key={achievement.achievementId}
                  className="rounded-2xl border border-white/15 bg-dark-background/35 p-6"
                >
                  <p className="text-xs font-semibold tracking-wider text-turmeric-yellow uppercase">
                    {achievement.competitionLevel}
                  </p>
                  <h3 className="mt-2 font-display text-xl text-white">
                    {achievement.achievementTitle}
                  </h3>
                  <p className="mt-2 text-sm text-mineral-ivory/80">{achievement.description}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-dark-background/30 px-6 py-12 text-center">
              <span
                className="material-symbols-outlined text-[32px] text-turmeric-yellow"
                aria-hidden="true"
              >
                emoji_events
              </span>
              <h3 className="font-display text-xl text-white">
                No verified achievements published
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-mineral-ivory/80">
                Verified competition results will appear here when the association publishes them.
              </p>
            </div>
          )}
        </Reveal>
      </Container>
    </section>
  );
}
