import {Award, Clapperboard, Film, Heart, Music, Play, Sparkles} from 'lucide-react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {FanIdentityCard} from '../components/FanIdentityCard.tsx';
import {PosterArtwork} from '../components/PosterArtwork.tsx';
import {useArchive} from '../context/ArchiveContext.tsx';

interface EmotionChapter {
  id: string;
  index: string;
  tabLabel: string;
  title: string;
  quote: string;
  essay: string;
  movieId: string;
  milestone: string;
}

const EMOTION_CHAPTERS: EmotionChapter[] = [
  {
    id: 'roar',
    index: '01',
    tabLabel: '01. The Roar on Screen',
    title: 'Raw Power & Unmatched Mass Presence',
    quote: 'When Young Tiger steps into the frame, the entire theatre rises in unison.',
    essay:
      'From the volcanic fury of Simhadri to the tempestuous intensity of Komaram Bheem in RRR, Jr. NTR commands the silver screen with rare emotional truth. Every elevation scene feels earned because he lives inside the heartbeat of the character first.',
    movieId: 'simhadri-2003',
    milestone: 'Career-defining mass phenomenon (2003)',
  },
  {
    id: 'grace',
    index: '02',
    tabLabel: '02. Dance & Grace',
    title: 'Precision Rhythm Without Effort',
    quote: 'Single-take choreography turned into pure celebration across generations.',
    essay:
      'Trained in Kuchipudi since childhood, Tarak turns complex rhythms into poetry in motion—from Nachore and Temper grooves to the Oscar-winning Naatu Naatu alongside Ram Charan. Watching him dance is a festival in every single theatre.',
    movieId: 'rrr-2022',
    milestone: 'Global Academy Award spotlight (2022–2023)',
  },
  {
    id: 'command',
    index: '03',
    tabLabel: '03. Voice & Emotion',
    title: 'Dialogue Diction That Shakes the Soul',
    quote: 'One pause, one tremor in his voice, and an entire cinema hall falls silent.',
    essay:
      'Whether delivering thunderous mythological Telugu in Yamadonga, piercing courtroom monologues in Temper, or quiet vulnerability in Aravinda Sametha, his command over diction and micro-expressions places him in a league of his own.',
    movieId: 'temper-2015',
    milestone: 'Transformative dramatic benchmark (2015)',
  },
  {
    id: 'vuyyuru',
    index: '04',
    tabLabel: '04. Vuyyuru Fandom',
    title: 'Pride of Vuyyuru NTR Fans',
    quote: 'Celebrating every first-day first-show, banner, and milestone with lifelong devotion.',
    essay:
      'For Bharath and the Vuyyuru NTR Fans community, admiring Young Tiger NTR is more than fandom—it is a bond built on loyalty, humility, and shared memories spanning three decades of Telugu cinema.',
    movieId: 'devara-part-1-2024',
    milestone: 'Latest tidal triumph (2024)',
  },
];

function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function FanIdentityPage() {
  const {movies, awards} = useArchive();
  const prefersReducedMotion = useReducedMotion();
  const [activeChapterId, setActiveChapterId] = useState(EMOTION_CHAPTERS[0].id);
  const [downloadingPass, setDownloadingPass] = useState(false);

  const activeChapter = useMemo(
    () => EMOTION_CHAPTERS.find((c) => c.id === activeChapterId) ?? EMOTION_CHAPTERS[0],
    [activeChapterId],
  );

  const spotlightMovie = useMemo(
    () => movies.find((m) => m.id === activeChapter.movieId) ?? movies[movies.length - 1],
    [movies, activeChapter.movieId],
  );

  const totalSongs = useMemo(
    () => movies.reduce((sum, movie) => sum + (movie.songs?.length ?? 0), 0),
    [movies],
  );

  const handleDownloadFanCard = async (portraitSrc: string) => {
    setDownloadingPass(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 675;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Obsidian & Crimson Gradient Base
      const bgGrad = ctx.createLinearGradient(0, 0, 1200, 675);
      bgGrad.addColorStop(0, '#070709');
      bgGrad.addColorStop(0.55, '#110B10');
      bgGrad.addColorStop(1, '#26080E');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1200, 675);

      const backdropImg = await loadCanvasImage(
        '/src/assets/images/fan_tribute_backdrop_1797051868470.jpg',
      );
      if (backdropImg) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.drawImage(backdropImg, 0, 0, 1200, 675);
        ctx.restore();
      }

      // Outer Gold Hairline Frame
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, 1144, 619);

      // Portrait Frame on Left
      const portraitImg = await loadCanvasImage(portraitSrc);
      ctx.save();
      ctx.fillStyle = '#0D0C12';
      ctx.fillRect(68, 78, 330, 440);
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 2;
      ctx.strokeRect(68, 78, 330, 440);
      if (portraitImg) {
        const scale = Math.max(330 / portraitImg.width, 440 / portraitImg.height);
        const w = portraitImg.width * scale;
        const h = portraitImg.height * scale;
        ctx.beginPath();
        ctx.rect(68, 78, 330, 440);
        ctx.clip();
        ctx.drawImage(portraitImg, 68 + (330 - w) / 2, 78, w, h);
      }
      ctx.restore();

      // Kicker
      ctx.fillStyle = '#E05860';
      ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('BHARATH FAN OF NTR  ·  FOREVER A YOUNG TIGER FAN', 442, 112);

      // Title
      ctx.fillStyle = '#F3D673';
      ctx.font = '700 36px "Cinzel", Georgia, serif';
      ctx.fillText('BHARATH – PROUD FAN OF', 442, 166);
      ctx.fillText('YOUNG TIGER NTR', 442, 212);

      // Quote
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(442, 240);
      ctx.lineTo(1124, 240);
      ctx.stroke();

      ctx.fillStyle = '#F4F3EF';
      ctx.font = 'italic 600 22px "Cinzel", Georgia, serif';
      ctx.fillText('"NTR IS NOT JUST AN ACTOR, HE IS AN EMOTION."', 442, 282);

      ctx.beginPath();
      ctx.moveTo(442, 306);
      ctx.lineTo(1124, 306);
      ctx.stroke();

      // Identity Box
      ctx.fillStyle = 'rgba(12, 11, 16, 0.88)';
      ctx.fillRect(442, 336, 682, 182);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
      ctx.strokeRect(442, 336, 682, 182);

      const fields = [
        ['NAME', 'BHARATH', 470, 386],
        ['IDENTITY', 'PROUD NTR FAN', 810, 386],
        ['FAN COMMUNITY', 'VUYYURU NTR FANS', 470, 468],
        ['FAVOURITE STAR', 'YOUNG TIGER NTR', 810, 468],
      ] as const;

      for (const [label, value, x, y] of fields) {
        ctx.fillStyle = '#9A968E';
        ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(label, x, y);
        ctx.fillStyle = label === 'NAME' ? '#F3D673' : '#F4F3EF';
        ctx.font = '700 21px "Cinzel", Georgia, serif';
        ctx.fillText(value, x, y + 30);
      }

      // Signature Footer
      ctx.fillStyle = '#F3D673';
      ctx.font = '700 18px "Cinzel", Georgia, serif';
      ctx.fillText('DESIGNED WITH LOVE FOR NTR ❤️', 68, 594);

      ctx.fillStyle = '#9A968E';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText('VUYYURU NTR FANS · OFFICIAL FAN TRIBUTE PASS', 734, 594);

      const link = document.createElement('a');
      link.download = 'bharath-ntr-fan-identity.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } finally {
      setDownloadingPass(false);
    }
  };

  return (
    <div className="bg-[#070709]">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16 space-y-14">
        {/* Top Editorial Masthead */}
        <div className="flex flex-col gap-3 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.22em] text-[#C84B52]">
              <Heart className="h-3.5 w-3.5 fill-[#C84B52] text-[#C84B52]" aria-hidden="true" />
              <span>PERSONAL FAN IDENTITY · VUYYURU NTR FANS</span>
            </p>
            <p className="mt-1.5 text-sm text-[#A8A49C]">
              A dedicated tribute crest celebrating Young Tiger Nandamuri Taraka Rama Rao Jr.
            </p>
          </div>
          <p className="font-mono text-xs font-semibold tabular-nums text-[#D4AF37]">
            {movies.length} Films · {totalSongs} Tracks · {awards.length} Honors
          </p>
        </div>

        {/* Hero Centerpiece Fan Identity Showcase */}
        <FanIdentityCard
          variant="page"
          onDownloadPass={handleDownloadFanCard}
          downloadingPass={downloadingPass}
        />

        {/* Interactive Chapter Tribute: Why NTR Is An Emotion */}
        <section
          aria-label="Why NTR Is An Emotion"
          className="rounded-3xl border border-white/10 bg-[#0D0C11] p-6 sm:p-10"
        >
          <div className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#D4AF37]">
                <Sparkles className="h-3.5 w-3.5 text-[#C84B52]" aria-hidden="true" />
                <span>FOREVER A YOUNG TIGER FAN</span>
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#F4F3EF] sm:text-3xl">
                NTR Is Not Just An Actor, He Is An Emotion
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Fan tribute chapters"
              className="flex flex-wrap gap-2"
            >
              {EMOTION_CHAPTERS.map((chapter) => {
                const isSelected = chapter.id === activeChapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveChapterId(chapter.id)}
                    className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'bg-[#D4AF37] text-[#070709]'
                        : 'border border-white/10 bg-[#14131A] text-[#C8C5BE] hover:border-[#D4AF37]/45 hover:text-white'
                    }`}
                  >
                    {chapter.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeChapter.id}
              initial={prefersReducedMotion ? false : {opacity: 0, y: 10}}
              animate={prefersReducedMotion ? undefined : {opacity: 1, y: 0}}
              exit={prefersReducedMotion ? undefined : {opacity: 0, y: -6}}
              transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
              className="mt-8 grid items-center gap-8 lg:grid-cols-12"
            >
              <div className="space-y-5 lg:col-span-7">
                <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#C84B52]">
                  CHAPTER {activeChapter.index} · {activeChapter.milestone.toUpperCase()}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#F3D673] sm:text-3xl">
                  {activeChapter.title}
                </h3>
                <p className="border-y border-[#D4AF37]/20 py-4 font-display text-lg italic text-[#F4F3EF]">
                  “{activeChapter.quote}”
                </p>
                <p className="max-w-2xl text-base leading-relaxed text-[#CFCBC2]">
                  {activeChapter.essay}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {spotlightMovie && (
                    <>
                      <Link
                        to={`/movie/${spotlightMovie.id}`}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#070709] whitespace-nowrap hover:bg-[#F0CF65]"
                      >
                        <Film className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Inspect {spotlightMovie.title}</span>
                      </Link>
                      {spotlightMovie.trailerUrl && (
                        <Link
                          to={`/trailers?movie=${encodeURIComponent(spotlightMovie.id)}`}
                          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#A32029] px-4 py-2 text-xs font-bold text-white whitespace-nowrap hover:bg-[#C84B52]"
                        >
                          <Play className="h-3.5 w-3.5 fill-current shrink-0" aria-hidden="true" />
                          <span>Watch Trailer</span>
                        </Link>
                      )}
                      {(spotlightMovie.songs?.length ?? 0) > 0 && (
                        <Link
                          to={`/songs?movie=${encodeURIComponent(spotlightMovie.id)}`}
                          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-[#18150E] px-4 py-2 text-xs font-semibold text-[#F0CF65] whitespace-nowrap hover:border-[#D4AF37]"
                        >
                          <Music className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Watch Songs ({spotlightMovie.songs?.length})</span>
                        </Link>
                      )}
                    </>
                  )}
                </div>
              </div>

              {spotlightMovie && (
                <div className="lg:col-span-5">
                  <Link
                    to={`/movie/${spotlightMovie.id}`}
                    className="group block rounded-2xl border border-[#D4AF37]/25 bg-[#121117] p-4 transition-colors hover:border-[#D4AF37]/60"
                  >
                    <PosterArtwork movie={spotlightMovie} />
                    <div className="mt-3 flex items-baseline justify-between gap-3">
                      <span className="truncate font-display text-base font-bold text-[#F4F3EF] group-hover:text-[#F0CF65]">
                        {spotlightMovie.title}
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums text-[#D4AF37] shrink-0">
                        {spotlightMovie.releaseYear}
                      </span>
                    </div>
                  </Link>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Archive Quick Directory Strip */}
        <section
          aria-label="Explore the archive"
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <Link
            to="/movies"
            className="rounded-2xl border border-white/10 bg-[#111116] p-6 transition-colors hover:border-[#D4AF37]/50"
          >
            <Film className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
            <p className="mt-4 font-mono text-2xl font-bold tabular-nums text-[#F4F3EF]">
              {movies.length} Films
            </p>
            <p className="mt-1 text-xs text-[#9A968E]">
              Complete chronological collection with original posters.
            </p>
          </Link>

          <Link
            to="/trailers"
            className="rounded-2xl border border-white/10 bg-[#111116] p-6 transition-colors hover:border-[#C84B52]/60"
          >
            <Clapperboard className="h-5 w-5 text-[#C84B52]" aria-hidden="true" />
            <p className="mt-4 font-mono text-2xl font-bold tabular-nums text-[#F4F3EF]">
              Trailers
            </p>
            <p className="mt-1 text-xs text-[#9A968E]">
              Verified theatrical trailers and official teasers.
            </p>
          </Link>

          <Link
            to="/songs"
            className="rounded-2xl border border-white/10 bg-[#111116] p-6 transition-colors hover:border-[#D4AF37]/50"
          >
            <Music className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
            <p className="mt-4 font-mono text-2xl font-bold tabular-nums text-[#F4F3EF]">
              {totalSongs} Songs
            </p>
            <p className="mt-1 text-xs text-[#9A968E]">
              Movie-wise video songs and full audio soundtracks.
            </p>
          </Link>

          <Link
            to="/awards"
            className="rounded-2xl border border-white/10 bg-[#111116] p-6 transition-colors hover:border-[#C84B52]/60"
          >
            <Award className="h-5 w-5 text-[#C84B52]" aria-hidden="true" />
            <p className="mt-4 font-mono text-2xl font-bold tabular-nums text-[#F4F3EF]">
              {awards.length} Honors
            </p>
            <p className="mt-1 text-xs text-[#9A968E]">
              Filmfare South, Nandi, SIIMA, and global acclaim.
            </p>
          </Link>
        </section>
      </div>
    </div>
  );
}
