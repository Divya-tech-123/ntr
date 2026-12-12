import {AlertCircle, Clapperboard, ExternalLink, Film, Play, Search} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {useArchive} from '../context/ArchiveContext.tsx';
import type {Movie} from '../types/archive.ts';
import {getYoutubeId} from '../utils/youtube.ts';

const TRAILER_TYPES = ['All', 'Official Trailer', 'Teaser', 'Re-Release Trailer', 'Promotional'];

interface TrailerEntry {
  id: string;
  movie: Movie;
  label: string;
  type: string;
  youtubeUrl: string;
  youtubeId: string;
}

export function TrailersPage() {
  const {movies, loading} = useArchive();
  const [searchParams] = useSearchParams();
  const movieParam = searchParams.get('movie') || '';
  const [selectedType, setSelectedType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const allTrailers = useMemo(() => {
    const list: TrailerEntry[] = [];
    for (const movie of movies) {
      const mainId = getYoutubeId(movie.trailerUrl);
      if (mainId && movie.trailerUrl) {
        list.push({
          id: `${movie.id}-main`,
          movie,
          label: movie.trailerLabel || `${movie.title} Official Trailer`,
          type: movie.trailerType || 'Official Trailer',
          youtubeUrl: movie.trailerUrl,
          youtubeId: mainId,
        });
      }
      const promoId = getYoutubeId(movie.promoTrailerUrl);
      if (promoId && movie.promoTrailerUrl) {
        list.push({
          id: `${movie.id}-promo`,
          movie,
          label: movie.promoTrailerLabel || `${movie.title} Promotional Video`,
          type: 'Promotional',
          youtubeUrl: movie.promoTrailerUrl,
          youtubeId: promoId,
        });
      }
    }
    return list.sort((a, b) => b.movie.releaseYear - a.movie.releaseYear);
  }, [movies]);

  const requestedMovie = useMemo(
    () => (movieParam && movies.find((m) => m.id === movieParam)) || null,
    [movies, movieParam],
  );

  const requestedHasTrailer = useMemo(
    () => Boolean(requestedMovie && allTrailers.some((t) => t.movie.id === requestedMovie.id)),
    [requestedMovie, allTrailers],
  );

  const filteredTrailers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTrailers.filter((entry) => {
      if (selectedType !== 'All' && entry.type !== selectedType) return false;
      if (
        q &&
        !(
          entry.movie.title.toLowerCase().includes(q) ||
          entry.label.toLowerCase().includes(q) ||
          entry.movie.director.toLowerCase().includes(q) ||
          String(entry.movie.releaseYear).includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [allTrailers, selectedType, searchQuery]);

  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    if (movieParam) {
      const found = allTrailers.find((t) => t.movie.id === movieParam);
      if (found) {
        setActiveId(found.id);
        return;
      }
    }
    if (filteredTrailers.length > 0 && !filteredTrailers.some((t) => t.id === activeId)) {
      setActiveId(filteredTrailers[0].id);
    }
  }, [movieParam, allTrailers, filteredTrailers, activeId]);

  const activeTrailer =
    filteredTrailers.find((t) => t.id === activeId) ?? filteredTrailers[0] ?? null;

  const missingTrailers = useMemo(
    () =>
      movies
        .filter((m) => !getYoutubeId(m.trailerUrl))
        .slice()
        .sort((a, b) => a.releaseYear - b.releaseYear),
    [movies],
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#D4AF37]">
            <Clapperboard className="h-3.5 w-3.5 text-[#C84B52]" aria-hidden="true" />
            <span>OFFICIAL TRAILERS &amp; TEASERS</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#F4F3EF] sm:text-4xl">
            NTR Trailers Collection
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#9A968E]">
            Watch verified official theatrical trailers, movie teasers, and promotional intros
            directly inside the cinema player.
          </p>
        </div>
        <p className="font-mono text-xs font-semibold text-[#D4AF37] shrink-0">
          {allTrailers.length} Verified Videos
        </p>
      </div>

      {requestedMovie && !requestedHasTrailer && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#D4AF37]/35 bg-[#19140C] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 text-[#D4AF37] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#F4F3EF]">
                Official trailer link unavailable for {requestedMovie.title} (
                {requestedMovie.releaseYear})
              </p>
              <p className="mt-0.5 text-xs text-[#B8B5AE]">
                No verified official YouTube trailer is currently linked for this film. You can
                watch other verified NTR trailers below or inspect the film details.
              </p>
            </div>
          </div>
          <Link
            to={`/movie/${requestedMovie.id}`}
            className="inline-flex min-h-9 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#0B0B0E] px-4 text-xs font-semibold text-[#F0CF65] hover:border-[#D4AF37] shrink-0"
          >
            Open Movie Details
          </Link>
        </div>
      )}

      {loading ? (
        <div className="mt-8 aspect-video w-full animate-pulse rounded-3xl bg-[#141419]" />
      ) : activeTrailer ? (
        <section
          aria-label="Trailer video player"
          className="mt-8 overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-[#0E0D12] p-4 shadow-2xl shadow-black/70 sm:p-6"
        >
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
            <iframe
              key={activeTrailer.youtubeId}
              src={`https://www.youtube.com/embed/${activeTrailer.youtubeId}?rel=0`}
              title={activeTrailer.label}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="aspect-video w-full"
            />
          </div>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#D4AF37]">
                <span className="rounded border border-[#D4AF37]/35 bg-[#1B170D] px-2 py-0.5 font-semibold">
                  {activeTrailer.type}
                </span>
                <span className="font-mono font-bold tabular-nums">
                  {activeTrailer.movie.releaseYear}
                </span>
                <span aria-hidden="true">·</span>
                <span>Dir. {activeTrailer.movie.director}</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#F4F3EF]">
                {activeTrailer.label}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={`/movie/${activeTrailer.movie.id}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-[#18171F] px-4 py-2 text-xs font-semibold text-[#F4F3EF] hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Movie Details</span>
              </Link>
              <a
                href={activeTrailer.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#070709] hover:bg-[#F0CF65]"
              >
                <span>Watch on YouTube</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      ) : null}

      <div className="mt-10 flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Trailer types">
          {TRAILER_TYPES.map((type) => {
            const isSelected = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedType(type)}
                className={`min-h-10 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#D4AF37] text-[#070709]'
                    : 'border border-white/10 bg-[#141419] text-[#B8B5AE] hover:border-[#D4AF37]/40 hover:text-white'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B7870]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trailers by movie or year..."
            aria-label="Search trailers"
            className="min-h-10 w-full rounded-lg border border-white/10 bg-[#111116] pl-10 pr-4 text-sm text-[#F4F3EF] placeholder-[#7B7870] focus:border-[#D4AF37] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTrailers.map((entry) => {
          const isSelected = activeTrailer?.id === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => {
                setActiveId(entry.id);
                window.scrollTo({top: 120, behavior: 'smooth'});
              }}
              className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                isSelected
                  ? 'border-[#D4AF37] bg-[#181512] shadow-lg shadow-[#D4AF37]/15'
                  : 'border-white/10 bg-[#111116] hover:border-[#D4AF37]/45'
              }`}
            >
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <img
                  src={`https://img.youtube.com/vi/${entry.youtubeId}/hqdefault.jpg`}
                  alt={entry.label}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <span
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-full border shadow-lg transition-transform group-hover:scale-110 ${
                      isSelected
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-[#070709]'
                        : 'border-[#D4AF37]/70 bg-black/80 text-[#F0CF65]'
                    }`}
                  >
                    <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                  </span>
                </div>
                <span className="absolute left-3 top-3 rounded bg-black/80 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#F0CF65]">
                  {entry.type}
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="truncate text-base font-bold text-[#F4F3EF] group-hover:text-[#D4AF37]">
                    {entry.movie.title}
                  </h3>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#D4AF37] shrink-0">
                    {entry.movie.releaseYear}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-[#9A968E]">{entry.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      {missingTrailers.length > 0 && (
        <section className="mt-14 rounded-2xl border border-white/10 bg-[#111116] p-6">
          <h2 className="font-display text-lg font-bold text-[#F4F3EF]">
            Movies Without Verified Official Trailer Links
          </h2>
          <p className="mt-1 text-xs text-[#9A968E]">
            In accordance with verified-link standards, official trailers are only embedded when an
            authentic YouTube trailer URL is verified. Trailer links are currently unavailable for:
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {missingTrailers.map((movie) => (
              <Link
                key={movie.id}
                to={`/movie/${movie.id}`}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-1.5 text-xs text-[#C8C5BE] transition-colors hover:border-[#D4AF37]/45 hover:text-[#F0CF65]"
              >
                {movie.title} ({movie.releaseYear})
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
