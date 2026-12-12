import {Link} from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-[#D4AF37]/20 bg-[#070709] py-12 text-sm text-[#9A968E]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-md space-y-2.5">
          <p className="font-display text-base font-bold tracking-[0.14em] text-[#D4AF37]">
            THE LEGACY OF YOUNG TIGER 🐯
          </p>
          <p className="text-xs leading-relaxed text-[#8E8A82]">
            A dedicated digital filmography celebrating the movies, official trailers, songs, and
            verified awards of Nandamuri Taraka Rama Rao Jr.
          </p>
          <p className="pt-1 text-xs font-semibold tracking-[0.16em] text-[#C84B52]">
            VUYYURU NTR FANS · BHARATH – FAN OF NTR 🐯❤️
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-10 gap-y-3 text-xs font-medium sm:grid-cols-3">
          <Link to="/" className="hover:text-[#D4AF37] transition-colors">
            Home
          </Link>
          <Link to="/movies" className="hover:text-[#D4AF37] transition-colors">
            Movies
          </Link>
          <Link to="/trailers" className="hover:text-[#D4AF37] transition-colors">
            Trailers
          </Link>
          <Link to="/songs" className="hover:text-[#D4AF37] transition-colors">
            Songs
          </Link>
          <Link to="/awards" className="hover:text-[#D4AF37] transition-colors">
            Awards
          </Link>
          <Link to="/about" className="hover:text-[#D4AF37] transition-colors">
            About
          </Link>
          <Link to="/fan-identity" className="text-[#F0CF65] hover:text-[#D4AF37] transition-colors">
            Fan Identity
          </Link>
          <Link to="/admin" className="text-[#7B7870] hover:text-[#D4AF37] transition-colors">
            Admin
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-7xl flex-col gap-2 border-t border-white/10 px-6 pt-6 text-xs text-[#6E6B65] sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} Young Tiger NTR Filmography Collection</span>
        <span className="font-semibold tracking-wider text-[#D4AF37]/85">
          DESIGNED WITH LOVE FOR NTR ❤️
        </span>
      </div>
    </footer>
  );
}
