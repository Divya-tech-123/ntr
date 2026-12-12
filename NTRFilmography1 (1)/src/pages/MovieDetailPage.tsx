import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Clapperboard,
  Disc3,
  ExternalLink,
  Film,
  Music,
  Play,
  Sparkles,
  UserCheck,
  Users,
  Volume2,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {PosterArtwork} from '../components/PosterArtwork.tsx';
import {useArchive} from '../context/ArchiveContext.tsx';
import type {Song} from '../types/archive.ts';
import {getYoutubeId} from '../utils/youtube.ts';

export function MovieDetailPage() {
  const {id} = useParams<{id: string}>();
  const {movies, loading} = useArchive();

  const movie = useMemo(() => movies.find((m) => m.id === id), [movies, id]);
  const trailerYoutubeId = useMemo(() => getYoutubeId(movie?.trailerUrl), [movie?.trailerUrl]);
  const fullMovieYoutubeId = useMemo(
    () => getYoutubeId(movie?.fullMovieUrl),
    [movie?.fullMovieUrl],
  );

  const playableSongs = useMemo(
    () =>
      (movie?.songs || [])
        .map((song) => ({song, youtubeId: getYoutubeId(song.youtubeUrl)}))
        .filter((item): item is {song: Song; youtubeId: string | null} =>
          Boolean(item.youtubeId || item.song.videoUrl || item.song.audioUrl),
        ),
    [movie],
  );

  const [selectedSongId, setSelectedSongId] = useState('');

  useEffect(() => {
    if (playableSongs.length > 0) {
      setSelectedSongId(playableSongs[0].song.id);
    } else {
      setSelectedSongId('');
    }
  }, [movie?.id, playableSongs]);

  const activeSong =
    playableSongs.find((item) => item.song.id === selectedSongId) ?? playableSongs[0] ?? null;

  const relatedMovies = useMemo(() => {
    if (!movie) return [];
    return movies
      .filter((m) => m.id !== movie.id)
      .map((m) => {
        let score = 0;
        if (m.director === movie.director) score += 3;
        if (m.musicDirector === movie.musicDirector) score += 2;
        if (m.genres.some((g) => movie.genres.includes(g))) score += 1;
        return {movie: m, score};
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || b.movie.releaseYear - a.movie.releaseYear)
      .slice(0, 4)
      .map((entry) => entry.movie);
  }, [movies, movie]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="h-96 animate-pulse rounded-2xl bg-[#141419]" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#F4F3EF]">Movie Not Found</h1>
        <p className="mt-2 text-sm text-[#9A968E]">
          The requested movie could not be found in the collection.
        </p>
        <Link
          to="/movies"
          className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#070709]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Movies</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#070709]">
      <div className="mx-auto max-w-7xl px-6 py-10 sm:py-14">
        <Link
          to="/movies"
          className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold tracking-wider text-[#D4AF37] hover:text-[#F0CF65] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>BACK TO MOVIES</span>
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <PosterArtwork movie={movie} size="detail" />
          </div>

          <div className="lg:col-span-8 space-y-8">
            <div className="border-b border-white/10 pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#D4AF37]">
                <span>{movie.roleType}</span>
                <span aria-hidden="true">·</span>
                <span>{movie.language}</span>
                <span aria-hidden="true">·</span>
                <span>{movie.status}</span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-bold text-[#F4F3EF] sm:text-5xl">
                {movie.title}
              </h1>
              <p className="mt-3 text-sm text-[#9A968E]">
                <span>Release Date: {movie.releaseDate}</span>
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                <span>{movie.genres.join(' / ')}</span>
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {trailerYoutubeId ? (
                  <a
                    href="#official-trailer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#A32029] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#C84B52]"
                  >
                    <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Watch Trailer</span>
                  </a>
                ) : (
                  <span className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/10 bg-[#141419] px-4 py-2 text-xs font-medium text-[#8E8A82]">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Official Trailer Unavailable</span>
                  </span>
                )}

                <Link
                  to={`/songs?movie=${encodeURIComponent(movie.id)}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D4AF37]/45 bg-[#1B170D] px-4 py-2 text-xs font-semibold text-[#F0CF65] transition-colors hover:border-[#D4AF37]"
                >
                  <Music className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {playableSongs.length > 0
                      ? `Watch Songs (${playableSongs.length})`
                      : 'Movie Songs'}
                  </span>
                </Link>

                {(fullMovieYoutubeId || movie.streamUrl) && (
                  <a
                    href="#full-movie"
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#070709] transition-colors hover:bg-[#F0CF65]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Watch Full Movie</span>
                  </a>
                )}

                {movie.streamingUrl && (
                  <a
                    href={movie.streamingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-[#141419] px-4 py-2 text-xs font-semibold text-[#F4F3EF] transition-colors hover:border-[#D4AF37]"
                  >
                    <span>Official Stream</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-[0.18em] text-[#D4AF37]">
                STORY SYNOPSIS
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#D8D5CE]">{movie.description}</p>
            </div>

            <div className="grid gap-6 border-y border-white/10 py-6 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Film className="mt-0.5 h-4 w-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#8E8A82]">Director</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#F4F3EF]">{movie.director}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Disc3 className="mt-0.5 h-4 w-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#8E8A82]">Music Director</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#F4F3EF]">
                    {movie.musicDirector}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-4 w-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#8E8A82]">Production Banner</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#F4F3EF]">
                    {movie.productionCompany}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UserCheck className="mt-0.5 h-4 w-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#8E8A82]">Character Portrayed</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#F4F3EF]">
                    {movie.characterName || 'Lead Role'}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#D4AF37]">
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>MAIN CAST</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#C8C5BE]">
                {movie.cast.join(' · ')}
              </p>
            </div>

            {(movie.boxOffice || (movie.highlights && movie.highlights.length > 0)) && (
              <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#111116] p-6 space-y-4">
                {movie.boxOffice && (
                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] text-[#D4AF37]">
                      VERIFIED COMMERCIAL RECORD
                    </p>
                    <p className="mt-1 text-base font-semibold text-[#F4F3EF]">{movie.boxOffice}</p>
                  </div>
                )}

                {movie.highlights && movie.highlights.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] text-[#D4AF37]">
                      MILESTONES & HIGHLIGHTS
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-[#C8C5BE]">
                      {movie.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Sparkles
                            className="mt-1 h-3.5 w-3.5 text-[#D4AF37] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <section id="official-trailer" className="mt-16 border-t border-white/10 pt-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#C84B52]">
                {movie.trailerType || 'OFFICIAL TRAILER'}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#F4F3EF]">
                {movie.trailerLabel || `${movie.title} Official Trailer`}
              </h2>
            </div>
            {trailerYoutubeId && movie.trailerUrl && (
              <a
                href={movie.trailerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] hover:text-[#F0CF65]"
              >
                <span>Open on YouTube</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          {trailerYoutubeId ? (
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#0B0B0E] p-2 sm:p-3">
              <iframe
                src={`https://www.youtube.com/embed/${trailerYoutubeId}?rel=0`}
                title={movie.trailerLabel || `${movie.title} Official Trailer`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="aspect-video w-full rounded-xl"
              />
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#111116] p-6 text-sm text-[#9A968E]">
              Official YouTube trailer link is currently unavailable for {movie.title}.
            </div>
          )}
        </section>

        <section id="movie-songs" className="mt-16 border-t border-white/10 pt-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#D4AF37]">SOUNDTRACK</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#F4F3EF]">
                Songs from {movie.title}
              </h2>
            </div>
            <Link
              to={`/songs?movie=${encodeURIComponent(movie.id)}`}
              className="text-xs font-semibold text-[#D4AF37] hover:text-[#F0CF65]"
            >
              Open Full Songs Collection →
            </Link>
          </div>

          {playableSongs.length > 0 && activeSong ? (
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#0B0B0E] p-3">
                {activeSong.youtubeId ? (
                  <iframe
                    key={activeSong.youtubeId}
                    src={`https://www.youtube.com/embed/${activeSong.youtubeId}?rel=0`}
                    title={activeSong.song.title}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="aspect-video w-full rounded-xl"
                  />
                ) : activeSong.song.videoUrl ? (
                  <video
                    key={activeSong.song.videoUrl}
                    src={activeSong.song.videoUrl}
                    poster={movie.posterUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="aspect-video w-full rounded-xl bg-black object-contain"
                  />
                ) : (
                  <div className="flex flex-col justify-center gap-4 rounded-xl bg-gradient-to-br from-[#16141C] to-[#0B0B0E] p-6">
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D4AF37]">
                      <Volume2 className="h-4 w-4 text-[#C84B52]" aria-hidden="true" />
                      <span>AUDIO SOUNDTRACK STREAM</span>
                    </div>
                    <p className="font-display text-xl font-bold text-[#F4F3EF]">
                      {activeSong.song.title}
                    </p>
                    <audio
                      key={activeSong.song.audioUrl}
                      src={activeSong.song.audioUrl}
                      controls
                      preload="metadata"
                      className="w-full"
                    />
                  </div>
                )}

                <div className="mt-3 px-1">
                  <p className="text-base font-bold text-[#F4F3EF]">{activeSong.song.title}</p>
                  <p className="text-xs text-[#9A968E]">
                    {activeSong.song.singer} · Music: {activeSong.song.musicDirector}
                  </p>
                  {activeSong.song.audioUrl && (activeSong.youtubeId || activeSong.song.videoUrl) && (
                    <audio
                      src={activeSong.song.audioUrl}
                      controls
                      preload="none"
                      className="mt-2.5 h-9 w-full"
                    />
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 max-h-[460px] space-y-3 overflow-y-auto pr-1">
                {playableSongs.map(({song, youtubeId}) => {
                  const isActive = activeSong.song.id === song.id;
                  return (
                    <button
                      key={song.id}
                      type="button"
                      onClick={() => setSelectedSongId(song.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${
                        isActive
                          ? 'border-[#D4AF37] bg-[#1B170D]'
                          : 'border-white/10 bg-[#111116] hover:border-[#D4AF37]/45'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#F4F3EF]">{song.title}</p>
                        <p className="mt-0.5 truncate text-xs text-[#9A968E]">
                          {song.singer} · {song.type}
                        </p>
                      </div>
                      {youtubeId || song.videoUrl ? (
                        <Play
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'fill-current text-[#D4AF37]' : 'text-[#9A968E]'
                          }`}
                          aria-hidden="true"
                        />
                      ) : (
                        <Volume2
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-[#D4AF37]' : 'text-[#9A968E]'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#111116] p-6 text-sm text-[#9A968E]">
              Official song links have not been added yet for {movie.title}.
            </div>
          )}
        </section>

        {(fullMovieYoutubeId || movie.streamUrl) && (
          <section id="full-movie" className="mt-16 border-t border-white/10 pt-12">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.18em] text-[#D4AF37]">
                  FEATURE FILM STREAM
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#F4F3EF]">
                  Watch Full Movie
                </h2>
              </div>
              {fullMovieYoutubeId && movie.fullMovieUrl && (
                <a
                  href={movie.fullMovieUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] hover:text-[#F0CF65]"
                >
                  <span>Open on YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#0B0B0E] p-2 sm:p-3">
              {fullMovieYoutubeId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${fullMovieYoutubeId}?rel=0`}
                  title={`${movie.title} Full Movie`}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="aspect-video w-full rounded-xl"
                />
              ) : (
                <video
                  src={movie.streamUrl}
                  poster={movie.posterUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="aspect-video w-full rounded-xl bg-black object-contain"
                />
              )}
            </div>
          </section>
        )}

        {relatedMovies.length > 0 && (
          <section className="mt-16 border-t border-white/10 pt-12">
            <h2 className="font-display text-2xl font-bold text-[#F4F3EF]">Related Films</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedMovies.map((item) => (
                <Link key={item.id} to={`/movie/${item.id}`} className="group flex flex-col">
                  <PosterArtwork movie={item} />
                  <h3 className="mt-3 truncate text-sm font-semibold text-[#F4F3EF] group-hover:text-[#D4AF37]">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-[#9A968E]">
                    <span className="tabular-nums">{item.releaseYear}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{item.director}</span>
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
