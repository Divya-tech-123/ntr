import {AlertCircle, Disc3, ExternalLink, Film, Music, Play, Search, Volume2} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {useArchive} from '../context/ArchiveContext.tsx';
import type {Movie, Song} from '../types/archive.ts';
import {getYoutubeId} from '../utils/youtube.ts';

interface PlayableSongEntry {
  song: Song;
  movie: Movie;
  youtubeId: string | null;
}

export function SongsPage() {
  const {movies, loading} = useArchive();
  const [searchParams, setSearchParams] = useSearchParams();
  const movieParam = searchParams.get('movie') || '';
  const [selectedMovieId, setSelectedMovieId] = useState(movieParam || 'All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (movieParam) {
      setSelectedMovieId(movieParam);
    }
  }, [movieParam]);

  const soundtrackMovies = useMemo(
    () =>
      movies
        .filter((m) =>
          (m.songs || []).some((s) => Boolean(getYoutubeId(s.youtubeUrl) || s.videoUrl || s.audioUrl)),
        )
        .slice()
        .sort((a, b) => b.releaseYear - a.releaseYear),
    [movies],
  );

  const allSongs = useMemo(() => {
    const entries: PlayableSongEntry[] = [];
    for (const movie of soundtrackMovies) {
      for (const song of movie.songs || []) {
        const youtubeId = getYoutubeId(song.youtubeUrl);
        if (youtubeId || song.videoUrl || song.audioUrl) {
          entries.push({song, movie, youtubeId});
        }
      }
    }
    return entries;
  }, [soundtrackMovies]);

  const filteredSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allSongs.filter(({song, movie}) => {
      if (selectedMovieId !== 'All' && movie.id !== selectedMovieId) return false;
      if (
        q &&
        !(
          song.title.toLowerCase().includes(q) ||
          song.singer.toLowerCase().includes(q) ||
          song.musicDirector.toLowerCase().includes(q) ||
          movie.title.toLowerCase().includes(q) ||
          String(movie.releaseYear).includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [allSongs, selectedMovieId, searchQuery]);

  const [activeSongId, setActiveSongId] = useState('');

  useEffect(() => {
    if (filteredSongs.length > 0 && !filteredSongs.some((s) => s.song.id === activeSongId)) {
      setActiveSongId(filteredSongs[0].song.id);
    }
  }, [filteredSongs, activeSongId]);

  const activeSong =
    filteredSongs.find((s) => s.song.id === activeSongId) ?? filteredSongs[0] ?? null;

  const groupedByMovie = useMemo(() => {
    const map = new Map<string, {movie: Movie; songs: PlayableSongEntry[]}>();
    for (const entry of filteredSongs) {
      const group = map.get(entry.movie.id);
      if (group) {
        group.songs.push(entry);
      } else {
        map.set(entry.movie.id, {movie: entry.movie, songs: [entry]});
      }
    }
    return Array.from(map.values()).sort((a, b) => b.movie.releaseYear - a.movie.releaseYear);
  }, [filteredSongs]);

  const selectedMovieObj =
    selectedMovieId === 'All' ? null : movies.find((m) => m.id === selectedMovieId) || null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#D4AF37]">
            <Music className="h-3.5 w-3.5 text-[#C84B52]" aria-hidden="true" />
            <span>OFFICIAL SOUNDTRACK ARCHIVE</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#F4F3EF] sm:text-4xl">
            NTR Songs Collection
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#9A968E]">
            Movie-wise official video songs, audio tracks, and background scores organized by film
            and release year, complete with music director credits.
          </p>
        </div>
        <p className="font-mono text-xs font-semibold text-[#D4AF37] shrink-0">
          {allSongs.length} Verified Tracks · {soundtrackMovies.length} Soundtracks
        </p>
      </div>

      {selectedMovieObj && (selectedMovieObj.songs?.length ?? 0) === 0 && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#D4AF37]/35 bg-[#19140C] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 text-[#D4AF37] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#F4F3EF]">
                Official song links unavailable for {selectedMovieObj.title} (
                {selectedMovieObj.releaseYear})
              </p>
              <p className="mt-0.5 text-xs text-[#B8B5AE]">
                No verified official song links are added for this film yet. Select another album
                below to listen.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedMovieId('All');
              setSearchParams({});
            }}
            className="inline-flex min-h-9 items-center justify-center rounded-lg bg-[#D4AF37] px-4 text-xs font-bold text-[#070709] shrink-0"
          >
            Show All Soundtracks
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-8 aspect-video w-full animate-pulse rounded-3xl bg-[#141419]" />
      ) : activeSong ? (
        <section
          aria-label="Song media player"
          className="mt-8 overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-[#0E0D12] p-4 shadow-2xl shadow-black/70 sm:p-6"
        >
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
            {activeSong.youtubeId ? (
              <iframe
                key={activeSong.youtubeId}
                src={`https://www.youtube.com/embed/${activeSong.youtubeId}?rel=0`}
                title={`${activeSong.song.title} — ${activeSong.movie.title}`}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="aspect-video w-full"
              />
            ) : activeSong.song.videoUrl ? (
              <video
                key={activeSong.song.videoUrl}
                src={activeSong.song.videoUrl}
                poster={activeSong.movie.posterUrl}
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full bg-black object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-6 bg-gradient-to-br from-[#16141C] via-[#0B0B0E] to-[#1A0C10] p-6 sm:flex-row sm:p-8">
                {activeSong.movie.posterUrl && (
                  <img
                    src={activeSong.movie.posterUrl}
                    alt={`${activeSong.movie.title} poster`}
                    className="h-44 w-32 rounded-xl border border-[#D4AF37]/30 object-cover shadow-xl shrink-0"
                  />
                )}
                <div className="w-full flex-1 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D4AF37]">
                    <Volume2 className="h-4 w-4 text-[#C84B52]" aria-hidden="true" />
                    <span>AUDIO SOUNDTRACK STREAM</span>
                  </div>
                  <p className="font-display text-xl font-bold text-[#F4F3EF] sm:text-2xl">
                    {activeSong.song.title}
                  </p>
                  <p className="text-xs text-[#9A968E]">
                    {activeSong.movie.title} ({activeSong.movie.releaseYear}) · Music:{' '}
                    {activeSong.song.musicDirector}
                  </p>
                  <audio
                    key={activeSong.song.audioUrl}
                    src={activeSong.song.audioUrl}
                    controls
                    preload="metadata"
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#D4AF37]">
                <span className="rounded border border-[#D4AF37]/35 bg-[#1B170D] px-2 py-0.5 font-semibold">
                  {activeSong.song.type}
                </span>
                <span className="font-semibold text-[#F4F3EF]">{activeSong.movie.title}</span>
                <span className="font-mono tabular-nums">({activeSong.movie.releaseYear})</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#F4F3EF]">
                {activeSong.song.title}
              </h2>
              <p className="mt-1 text-xs text-[#B8B5AE]">
                Credit: <span className="text-[#F4F3EF]">{activeSong.song.singer}</span> · Music
                Director: <span className="text-[#F4F3EF]">{activeSong.song.musicDirector}</span>
              </p>
              {activeSong.song.audioUrl && (activeSong.youtubeId || activeSong.song.videoUrl) && (
                <div className="mt-3 max-w-md">
                  <audio
                    src={activeSong.song.audioUrl}
                    controls
                    preload="none"
                    className="h-9 w-full"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={`/movie/${activeSong.movie.id}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-[#18171F] px-4 py-2 text-xs font-semibold text-[#F4F3EF] hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Movie Details</span>
              </Link>
              {activeSong.song.youtubeUrl && (
                <a
                  href={activeSong.song.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#070709] hover:bg-[#F0CF65]"
                >
                  <span>Open on YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </section>
      ) : null}

      <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#111116] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B7870]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by song title, singer, music director, or movie..."
            aria-label="Search songs"
            className="min-h-10 w-full rounded-lg border border-white/10 bg-[#070709] pl-10 pr-4 text-sm text-[#F4F3EF] placeholder-[#7B7870] focus:border-[#D4AF37] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter songs by movie"
          value={selectedMovieId}
          onChange={(e) => {
            const val = e.target.value;
            setSelectedMovieId(val);
            setSearchParams(val === 'All' ? {} : {movie: val});
          }}
          className="min-h-10 rounded-lg border border-white/10 bg-[#070709] px-3.5 text-sm text-[#F4F3EF] focus:border-[#D4AF37] focus:outline-none"
        >
          <option value="All">All Movies ({soundtrackMovies.length})</option>
          {soundtrackMovies.map((movie) => (
            <option key={movie.id} value={movie.id}>
              {movie.title} ({movie.releaseYear})
            </option>
          ))}
        </select>
      </div>

      <div className="mt-10 space-y-8">
        {groupedByMovie.map(({movie, songs}) => (
          <section
            key={movie.id}
            className="rounded-2xl border border-white/10 bg-[#111116] p-5 sm:p-6"
          >
            <div className="flex flex-col gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Disc3 className="h-5 w-5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-xl font-bold text-[#F4F3EF]">{movie.title}</h2>
                  <p className="text-xs text-[#9A968E]">
                    <span className="font-mono text-[#D4AF37]">{movie.releaseYear}</span> · Music:{' '}
                    {movie.musicDirector} · {songs.length} tracks
                  </p>
                </div>
              </div>
              <Link
                to={`/movie/${movie.id}`}
                className="text-xs font-semibold text-[#D4AF37] hover:text-[#F0CF65]"
              >
                View Movie Details →
              </Link>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {songs.map(({song, youtubeId}) => {
                const isSelected = activeSong?.song.id === song.id;
                const thumbUrl = youtubeId
                  ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
                  : movie.posterUrl;

                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => {
                      setActiveSongId(song.id);
                      window.scrollTo({top: 120, behavior: 'smooth'});
                    }}
                    className={`group flex items-center gap-3.5 rounded-xl border p-3 text-left transition-all ${
                      isSelected
                        ? 'border-[#D4AF37] bg-[#1B170D]'
                        : 'border-white/10 bg-[#0B0B0E] hover:border-[#D4AF37]/45'
                    }`}
                  >
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-black">
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={song.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#18171F]">
                          <Music className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
                        </div>
                      )}
                      <span
                        className={`absolute inset-0 flex items-center justify-center bg-black/45 ${
                          isSelected ? 'text-[#D4AF37]' : 'text-white'
                        }`}
                      >
                        {youtubeId || song.videoUrl ? (
                          <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                        ) : (
                          <Volume2 className="h-5 w-5" aria-hidden="true" />
                        )}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#F4F3EF] group-hover:text-[#D4AF37]">
                        {song.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#9A968E]">{song.singer}</p>
                      <div className="mt-1 flex items-center gap-2 text-[10px] text-[#D4AF37]">
                        <span>{song.type}</span>
                        <span>·</span>
                        <span className="truncate text-[#8E8A82]">{song.musicDirector}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
