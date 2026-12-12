import {ArrowUpDown, Film, Info, Music, Play, Search} from 'lucide-react';
import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {PosterArtwork} from '../components/PosterArtwork.tsx';
import {useArchive} from '../context/ArchiveContext.tsx';
import {getYoutubeId} from '../utils/youtube.ts';

export function MoviesPage() {
  const {movies, loading} = useArchive();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('All');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const years = useMemo(
    () => ['All', ...Array.from(new Set(movies.map((m) => m.releaseYear))).sort((a, b) => b - a).map(String)],
    [movies],
  );

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return movies
      .filter((m) => {
        if (selectedYear !== 'All' && String(m.releaseYear) !== selectedYear) {
          return false;
        }
        if (q) {
          const matches =
            m.title.toLowerCase().includes(q) ||
            m.director.toLowerCase().includes(q) ||
            m.genres.some((g) => g.toLowerCase().includes(q)) ||
            String(m.releaseYear).includes(q) ||
            (m.characterName?.toLowerCase().includes(q) ?? false);
          if (!matches) return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => (sortOrder === 'asc' ? a.releaseYear - b.releaseYear : b.releaseYear - a.releaseYear));
  }, [movies, searchQuery, selectedYear, sortOrder]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#D4AF37]">
            <Film className="h-3.5 w-3.5 text-[#C84B52]" aria-hidden="true" />
            <span>CHRONOLOGICAL FILMOGRAPHY</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#F4F3EF] sm:text-4xl">
            Complete NTR Movie Collection
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#9A968E]">
            Every Jr. NTR feature film arranged chronologically with original posters, release year,
            director, genre, official trailers, songs, and complete movie details.
          </p>
        </div>
        <p className="font-mono text-xs font-semibold text-[#D4AF37] shrink-0">
          {filteredMovies.length} of {movies.length} Films
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#111116] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B7870]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search movies by title, director, genre, or year..."
            aria-label="Search movies"
            className="min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] pl-10 pr-4 text-sm text-[#F4F3EF] placeholder-[#7B7870] focus:border-[#D4AF37] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by release year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="min-h-10 rounded-lg border border-white/10 bg-[#070709] px-3.5 text-sm text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year === 'All' ? 'All Years' : `Year: ${year}`}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D4AF37]/35 bg-[#070709] px-4 text-xs font-semibold text-[#F0CF65] transition-colors hover:border-[#D4AF37]"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>{sortOrder === 'asc' ? 'Oldest to Newest' : 'Newest to Oldest'}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({length: 6}).map((_, idx) => (
            <div key={idx} className="h-96 animate-pulse rounded-2xl bg-[#141419]" />
          ))}
        </div>
      ) : filteredMovies.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#111116] p-10 text-center">
          <p className="text-base font-semibold text-[#F4F3EF]">No movies matched your filter.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedYear('All');
            }}
            className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-[#D4AF37] px-4 text-xs font-bold text-[#070709]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMovies.map((movie) => {
            const hasTrailer = Boolean(getYoutubeId(movie.trailerUrl));
            const songCount = movie.songs?.length ?? 0;
            return (
              <article
                key={movie.id}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111116] p-4 transition-colors hover:border-[#D4AF37]/45"
              >
                <div>
                  <Link
                    to={`/movie/${movie.id}`}
                    className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37]"
                  >
                    <PosterArtwork movie={movie} />
                  </Link>

                  <div className="mt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <Link
                        to={`/movie/${movie.id}`}
                        className="text-lg font-bold text-[#F4F3EF] transition-colors group-hover:text-[#D4AF37]"
                      >
                        {movie.title}
                      </Link>
                      <span className="font-mono text-xs font-bold tabular-nums text-[#D4AF37] shrink-0">
                        {movie.releaseYear}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#C84B52]">
                      Dir. {movie.director} · {movie.genres.join(', ')}
                    </p>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#B8B5AE]">
                      {movie.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                  <Link
                    to={`/trailers?movie=${encodeURIComponent(movie.id)}`}
                    className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                      hasTrailer
                        ? 'bg-[#A32029] text-white hover:bg-[#C84B52]'
                        : 'border border-white/10 bg-[#18171E] text-[#8E8A82] hover:border-white/25 hover:text-[#C8C5BE]'
                    }`}
                  >
                    <Play className="h-3 w-3 fill-current shrink-0" aria-hidden="true" />
                    <span>{hasTrailer ? 'Watch Trailer' : 'No Trailer'}</span>
                  </Link>

                  <Link
                    to={`/songs?movie=${encodeURIComponent(movie.id)}`}
                    className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                      songCount > 0
                        ? 'border border-[#D4AF37]/45 bg-[#1B170D] text-[#F0CF65] hover:border-[#D4AF37] hover:bg-[#262011]'
                        : 'border border-white/10 bg-[#18171E] text-[#8E8A82] hover:border-white/25 hover:text-[#C8C5BE]'
                    }`}
                  >
                    <Music className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{songCount > 0 ? `Watch Songs (${songCount})` : 'Watch Songs'}</span>
                  </Link>

                  <Link
                    to={`/movie/${movie.id}`}
                    className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg bg-[#D4AF37] px-3 text-xs font-bold text-[#070709] whitespace-nowrap transition-colors hover:bg-[#F0CF65]"
                  >
                    <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Details</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
