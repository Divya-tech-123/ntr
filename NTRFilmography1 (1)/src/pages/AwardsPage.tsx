import {Award, CheckCircle2, Sparkles, Trophy} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useArchive} from '../context/ArchiveContext.tsx';

const AWARD_BODIES = [
  'All',
  'Filmfare',
  'Nandi',
  'SIIMA',
  'CineMAA',
  'IIFA Utsavam',
  'International & National',
];

export function AwardsPage() {
  const {awards, loading} = useArchive();
  const [selectedBody, setSelectedBody] = useState('All');

  const filteredAwards = useMemo(
    () =>
      (selectedBody === 'All' ? awards : awards.filter((a) => a.body === selectedBody))
        .slice()
        .sort((a, b) => b.year - a.year),
    [awards, selectedBody],
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF37]">
          VERIFIED HONORS &amp; ACHIEVEMENTS
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#F4F3EF] sm:text-4xl">
          Awards &amp; Achievements
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9A968E]">
          Verified Filmfare Awards South, Government of Andhra Pradesh Nandi Awards, SIIMA,
          CineMAA, IIFA Utsavam, and international accolades honoring Jr. NTR’s screen performances.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Award organizations">
        {AWARD_BODIES.map((body) => {
          const isSelected = selectedBody === body;
          return (
            <button
              key={body}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedBody(body)}
              className={`min-h-10 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isSelected
                  ? 'bg-[#D4AF37] text-[#070709]'
                  : 'border border-white/10 bg-[#141419] text-[#B8B5AE] hover:border-[#D4AF37]/40 hover:text-white'
              }`}
            >
              {body}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({length: 6}).map((_, idx) => (
            <div key={idx} className="h-44 animate-pulse rounded-2xl bg-[#141419]" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAwards.map((award) => (
            <article
              key={award.id}
              className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/25 bg-gradient-to-br from-[#131217] to-[#0D0B0F] p-5 transition-colors hover:border-[#D4AF37]/55"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tabular-nums text-[#D4AF37]">
                    <Trophy className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                    <span>{award.year}</span>
                  </span>
                  {award.result === 'Winner' ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-2 py-0.5 text-[11px] font-semibold text-[#F0CF65]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>Winner</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-[#C8C5BE]">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>Nominated</span>
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-lg font-bold text-[#F4F3EF]">
                  {award.awardName}
                </h2>
                <p className="mt-1 text-xs font-semibold text-[#C84B52]">{award.movie}</p>
              </div>
              <p className="mt-4 border-t border-white/10 pt-3 text-xs text-[#A8A49C]">
                {award.category}
              </p>
            </article>
          ))}
        </div>
      )}

      <section className="mt-12 overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#111116]">
        <div className="grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0B0B0E] p-2">
              <img
                src="/assets/aistudio/image_d2d76827.png"
                alt="Jr. NTR formal portrait"
                loading="lazy"
                className="h-auto w-full max-h-80 object-contain object-center"
              />
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#D4AF37]">
              <Award className="h-4 w-4 text-[#C84B52]" aria-hidden="true" />
              <span>MAJOR CAREER ACHIEVEMENTS</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#F4F3EF]">
              Pan-India &amp; Global Cinema Milestones
            </h2>
            <ul className="space-y-3 text-sm leading-relaxed text-[#C8C5BE]">
              <li>
                <strong className="text-[#F4F3EF]">Child Artist National Recognition:</strong>{' '}
                Portrayed Lord Rama in Gunasekhar’s <em>Ramayanam</em> (1997), which won the
                National Film Award for Best Children’s Film.
              </li>
              <li>
                <strong className="text-[#F4F3EF]">Three-Time Filmfare Best Actor Winner:</strong>{' '}
                Honored for <em>Yamadonga</em> (2007), <em>Nannaku Prematho</em> (2016), and{' '}
                <em>RRR</em> (2022).
              </li>
              <li>
                <strong className="text-[#F4F3EF]">Two-Time Nandi Award Honoree:</strong> Recognized
                by the Government of Andhra Pradesh for <em>Aadi</em> (2002 Special Jury) and Best
                Actor for <em>Nannaku Prematho</em> &amp; <em>Janatha Garage</em> (2016).
              </li>
              <li>
                <strong className="text-[#F4F3EF]">Global Oscar &amp; Golden Globe Moment:</strong>{' '}
                Co-performed the iconic “Naatu Naatu” from <em>RRR</em>, which won both the Academy
                Award (Oscar) and Golden Globe Award for Best Original Song in 2023, alongside a
                Critics’ Choice Super Award nomination for Best Actor in an Action Movie.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
