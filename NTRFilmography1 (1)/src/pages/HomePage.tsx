import {Award, ChevronRight, Clapperboard, Film, Music, Play} from 'lucide-react';
import {useMemo} from 'react';
import {Link} from 'react-router-dom';
import {FanIdentityCard} from '../components/FanIdentityCard.tsx';
import {PosterArtwork} from '../components/PosterArtwork.tsx';
import {useArchive} from '../context/ArchiveContext.tsx';

const FEATURED_IDS = [
  'rrr-2022',
  'devara-part-1-2024',
  'aravinda-sametha-2018',
  'janatha-garage-2016',
  'nannaku-prematho-2016',
  'temper-2015',
  'yamadonga-2007',
  'simhadri-2003',
];

export function HomePage() {
  const {movies, loading} = useArchive();

  const featuredMovies = useMemo(() => {
    const picked = FEATURED_IDS.map((id) => movies.find((m) => m.id === id)).filter(
      (m): m is NonNullable<typeof m> => Boolean(m),
    );
    return picked.length > 0 ? picked : movies.slice(0, 8);
  }, [movies]);

  return (
    <div className="bg-[#070709]">
      <section className="relative overflow-hidden border-b border-[#D4AF37]/20">
        <img
          src="/src/assets/images/hero_cinema_stage_1796961669334.jpg"
          alt="Cinematic dark stage spotlight"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/82 to-[#070709]/55" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_30%,rgba(212,175,55,0.12),transparent_45%),radial-gradient(circle_at_80%_72%,rgba(163,32,41,0.2),transparent_52%)]" />

        <div className="relative mx-auto grid min-h-[72vh] max-w-7xl items-center gap-10 px-6 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold tracking-[0.26em] text-[#C84B52]">
              OFFICIAL TRIBUTE ARCHIVE
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.06] tracking-wide sm:text-5xl lg:text-6xl">
              <span className="text-gold-gradient">THE LEGACY OF YOUNG TIGER</span>
            </h1>
            <p className="mt-3 font-display text-lg font-semibold tracking-[0.14em] text-[#F4F3EF] sm:text-xl">
              Nandamuri Taraka Rama Rao Jr.
            </p>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#CFCBC2]">
              Explore the complete movie collection, verified official trailers, curated film songs,
              and honored awards of Telugu cinema’s powerhouse performer—from <em>Student No: 1</em>{' '}
              and <em>Simhadri</em> to <em>Temper</em>, <em>RRR</em>, and <em>Devara: Part 1</em>.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/movies"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#E6C356] px-5 py-2.5 text-sm font-bold text-[#070709] shadow-lg shadow-[#D4AF37]/20 transition-transform hover:scale-[1.02]"
              >
                <Film className="h-4 w-4" aria-hidden="true" />
                <span>Explore Movies</span>
              </Link>
              <Link
                to="/trailers"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#C84B52]/75 bg-[#1B0B0E]/90 px-5 py-2.5 text-sm font-semibold text-[#F4F3EF] transition-colors hover:border-[#E05860] hover:bg-[#291015]"
              >
                <Clapperboard className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Watch Trailers</span>
              </Link>
              <Link
                to="/songs"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#D4AF37]/45 bg-[#121116]/90 px-5 py-2.5 text-sm font-semibold text-[#F0CF65] transition-colors hover:border-[#D4AF37] hover:bg-[#191720]"
              >
                <Music className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Songs</span>
              </Link>
              <Link
                to="/awards"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#111116]/90 px-5 py-2.5 text-sm font-semibold text-[#F4F3EF] transition-colors hover:border-[#D4AF37]/60 hover:text-[#F0CF65]"
              >
                <Award className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Awards</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#111116]/90 p-3 shadow-2xl shadow-black/75">
              <div className="flex items-center justify-center overflow-hidden rounded-xl bg-[#0B0B0E]">
                <img
                  src="/assets/aistudio/image_d2d76827.png"
                  alt="Nandamuri Taraka Rama Rao Jr. studio portrait"
                  decoding="async"
                  className="h-auto w-full max-h-[460px] object-contain object-center"
                />
              </div>
              <div className="mt-3 flex items-center justify-between px-2 text-xs text-[#A8A49C]">
                <span className="font-semibold text-[#F4F3EF]">Young Tiger Jr. NTR</span>
                <span className="text-[#D4AF37]">Movies · Trailers · Songs · Awards</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pt-14 pb-4">
        <FanIdentityCard variant="home" />
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C84B52]">
              SIGNATURE FILMOGRAPHY
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#F4F3EF] sm:text-3xl">
              Featured Movie Highlights
            </h2>
          </div>
          <Link
            to="/movies"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D4AF37] hover:text-[#F0CF65] transition-colors"
          >
            <span>View Complete Collection ({movies.length})</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({length: 8}).map((_, idx) => (
              <div key={idx} className="aspect-[3/4] animate-pulse rounded-xl bg-[#141419]" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredMovies.map((movie) => (
              <div
                key={movie.id}
                className="group flex flex-col rounded-2xl border border-white/10 bg-[#111116] p-3.5 transition-colors hover:border-[#D4AF37]/45"
              >
                <Link
                  to={`/movie/${movie.id}`}
                  className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37]"
                >
                  <PosterArtwork movie={movie} />
                </Link>

                <div className="mt-3.5 flex flex-1 flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <Link
                        to={`/movie/${movie.id}`}
                        className="truncate text-base font-semibold text-[#F4F3EF] group-hover:text-[#D4AF37] transition-colors"
                      >
                        {movie.title}
                      </Link>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#D4AF37] shrink-0">
                        {movie.releaseYear}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-[#9A968E]">
                      {movie.director} · {movie.genres.slice(0, 2).join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      to={`/movie/${movie.id}`}
                      className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg border border-white/15 bg-[#18171F] px-3 text-xs font-semibold text-[#F4F3EF] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
                    >
                      Details
                    </Link>
                    {movie.trailerUrl && (
                      <Link
                        to={`/trailers?movie=${encodeURIComponent(movie.id)}`}
                        className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg bg-[#A32029] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#C84B52]"
                      >
                        <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>Trailer</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="border-t border-white/10 bg-[#0A0A0E] py-14">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/movies"
              className="rounded-2xl border border-white/10 bg-[#111116] p-6 transition-all hover:-translate-y-0.5 hover:border-[#D4AF37]/50"
            >
              <Film className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-[#F4F3EF]">Movies</h3>
              <p className="mt-1.5 text-sm text-[#9A968E]">
                Browse every Jr. NTR release chronologically with posters, trailers, and song
                links.
              </p>
            </Link>

            <Link
              to="/trailers"
              className="rounded-2xl border border-white/10 bg-[#111116] p-6 transition-all hover:-translate-y-0.5 hover:border-[#D4AF37]/50"
            >
              <Clapperboard className="h-5 w-5 text-[#C84B52]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-[#F4F3EF]">Trailers</h3>
              <p className="mt-1.5 text-sm text-[#9A968E]">
                Watch official theatrical trailers, teasers, and promotional clips directly on site.
              </p>
            </Link>

            <Link
              to="/songs"
              className="rounded-2xl border border-white/10 bg-[#111116] p-6 transition-all hover:-translate-y-0.5 hover:border-[#D4AF37]/50"
            >
              <Music className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-[#F4F3EF]">Songs</h3>
              <p className="mt-1.5 text-sm text-[#9A968E]">
                Listen to movie-wise official video songs and lyrical tracks organized by year.
              </p>
            </Link>

            <Link
              to="/awards"
              className="rounded-2xl border border-white/10 bg-[#111116] p-6 transition-all hover:-translate-y-0.5 hover:border-[#D4AF37]/50"
            >
              <Award className="h-5 w-5 text-[#C84B52]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-[#F4F3EF]">Awards</h3>
              <p className="mt-1.5 text-sm text-[#9A968E]">
                Verified Filmfare South, Nandi, SIIMA, CineMAA, and international milestones.
              </p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
