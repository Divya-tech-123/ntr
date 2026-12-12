import {ChevronRight, Music, Search, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useArchive} from '../context/ArchiveContext.tsx';

export function SearchModal({open, onClose}: {open: boolean; onClose: () => void}) {
  const {movies, awards} = useArchive();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        movies: movies.slice().sort((a, b) => b.releaseYear - a.releaseYear).slice(0, 6),
        songs: [],
        awards: [],
      };
    }
    return {
      movies: movies.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          String(m.releaseYear).includes(q) ||
          m.director.toLowerCase().includes(q) ||
          m.genres.some((g) => g.toLowerCase().includes(q)) ||
          m.cast.some((c) => c.toLowerCase().includes(q)) ||
          m.musicDirector.toLowerCase().includes(q),
      ),
      songs: movies.flatMap((m) =>
        (m.songs || [])
          .filter(
            (s) =>
              s.title.toLowerCase().includes(q) ||
              s.singer.toLowerCase().includes(q) ||
              s.musicDirector.toLowerCase().includes(q) ||
              m.title.toLowerCase().includes(q),
          )
          .map((s) => ({
            ...s,
            movieId: m.id,
            movieTitle: m.title,
            releaseYear: m.releaseYear,
          })),
      ),
      awards: awards.filter(
        (a) =>
          a.awardName.toLowerCase().includes(q) ||
          a.movie.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          String(a.year).includes(q),
      ),
    };
  }, [query, movies, awards]);

  if (!open) return null;

  const goTo = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Jr. NTR archive"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-16 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#111116] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <Search className="h-5 w-5 text-[#D4AF37] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, songs, directors, years, or awards..."
            className="w-full bg-transparent text-sm text-[#F4F3EF] placeholder-[#7B7870] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9A968E] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-wider text-[#9A968E]">
              {query.trim() ? `Movies (${results.movies.length})` : 'Recent Films'}
            </p>
            {results.movies.length === 0 ? (
              <p className="text-sm text-[#7B7870]">No movies matched your search.</p>
            ) : (
              <div className="divide-y divide-white/5">
                {results.movies.slice(0, 8).map((movie) => (
                  <button
                    key={movie.id}
                    type="button"
                    onClick={() => goTo(`/movie/${movie.id}`)}
                    className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-white/[0.03] px-2 rounded-lg"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F4F3EF]">{movie.title}</p>
                      <p className="mt-0.5 truncate text-xs text-[#9A968E]">
                        <span className="tabular-nums">{movie.releaseYear}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{movie.director}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{movie.genres.join(', ')}</span>
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {query.trim() && results.songs.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-semibold tracking-wider text-[#9A968E]">
                Songs ({results.songs.length})
              </p>
              <div className="divide-y divide-white/5">
                {results.songs.slice(0, 5).map((song) => (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => goTo(`/songs?movie=${encodeURIComponent(song.movieId)}`)}
                    className="flex w-full items-center justify-between gap-4 py-2.5 px-2 text-left rounded-lg hover:bg-white/[0.03]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Music className="h-4 w-4 text-[#C84B52] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F4F3EF]">{song.title}</p>
                        <p className="truncate text-xs text-[#9A968E]">
                          {song.movieTitle} ({song.releaseYear}) · {song.singer}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim() && results.awards.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-semibold tracking-wider text-[#9A968E]">
                Awards ({results.awards.length})
              </p>
              <div className="divide-y divide-white/5">
                {results.awards.slice(0, 4).map((award) => (
                  <button
                    key={award.id}
                    type="button"
                    onClick={() => goTo('/awards')}
                    className="flex w-full items-center justify-between gap-4 py-2.5 px-2 text-left rounded-lg hover:bg-white/[0.03]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F4F3EF]">
                        {award.awardName} — {award.movie}
                      </p>
                      <p className="text-xs text-[#9A968E]">
                        <span className="tabular-nums">{award.year}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{award.category}</span>
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
