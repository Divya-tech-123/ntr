import {Film} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {Movie, PosterTheme} from '../types/archive.ts';

const POSTER_THEMES: Record<PosterTheme, {bg: string}> = {
  crimson: {bg: 'from-[#2A0B0F] via-[#12090B] to-[#070709]'},
  coastal: {bg: 'from-[#0C1922] via-[#0B1016] to-[#070709]'},
  gold: {bg: 'from-[#231B09] via-[#12100B] to-[#070709]'},
  emerald: {bg: 'from-[#0D1E17] via-[#0A110E] to-[#070709]'},
  classic: {bg: 'from-[#181820] via-[#0E0E13] to-[#070709]'},
};

export function PosterArtwork({movie, size = 'card'}: {movie: Movie; size?: 'card' | 'detail'}) {
  const [imgError, setImgError] = useState(false);
  const [naturalSize, setNaturalSize] = useState<{w: number; h: number} | null>(null);
  const theme = POSTER_THEMES[movie.posterTheme || 'gold'] || POSTER_THEMES.gold;

  useEffect(() => {
    setImgError(false);
    setNaturalSize(null);
  }, [movie.posterUrl]);

  if (movie.posterUrl && !imgError) {
    return (
      <div
        className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0B0B0E] transition-all duration-200 ${
          size === 'detail'
            ? 'p-3 sm:p-4'
            : 'aspect-[3/4] p-2 group-hover:border-[#D4AF37]/50 group-hover:shadow-lg group-hover:shadow-[#D4AF37]/10'
        }`}
      >
        <img
          src={movie.posterUrl}
          alt={`${movie.title} (${movie.releaseYear}) poster`}
          loading={size === 'detail' ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            const target = e.currentTarget;
            if (target.naturalWidth > 0 && target.naturalHeight > 0) {
              setNaturalSize({w: target.naturalWidth, h: target.naturalHeight});
            }
          }}
          onError={() => setImgError(true)}
          style={naturalSize ? {maxWidth: `${naturalSize.w}px`} : undefined}
          className={`h-auto w-full object-contain object-center transition-transform duration-300 ${
            size === 'detail' ? 'max-h-[700px]' : 'max-h-full group-hover:scale-[1.03]'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-xl border border-[#D4AF37]/25 bg-gradient-to-b ${theme.bg} p-5 select-none`}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/45 to-transparent" />
      <div className="relative z-10 flex items-center justify-between border-b border-[#D4AF37]/25 pb-2.5 text-[11px] font-medium tracking-[0.14em] text-[#D4AF37]">
        <span className="truncate">{movie.productionCompany.split('/')[0].trim()}</span>
        <span className="font-mono tabular-nums shrink-0">{movie.releaseYear}</span>
      </div>
      <div className="relative z-10 my-auto flex flex-col items-center text-center">
        <Film className="mb-3 h-5 w-5 text-[#D4AF37]/70" aria-hidden="true" />
        <p className="text-[11px] font-medium tracking-[0.16em] text-[#C8C5BE] uppercase">
          Jr. NTR
        </p>
        <h3
          className={`mt-2 font-display font-bold leading-tight tracking-wide text-[#F4F3EF] ${
            size === 'detail' ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
          }`}
        >
          {movie.title}
        </h3>
      </div>
      <div className="relative z-10 border-t border-white/10 pt-3 text-center">
        <p className="truncate text-[11px] font-medium tracking-wider text-[#B8B5AE]">
          DIR. {movie.director.toUpperCase()}
        </p>
      </div>
    </div>
  );
}
