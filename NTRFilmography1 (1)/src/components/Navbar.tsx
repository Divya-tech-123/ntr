import {Menu, Search, X} from 'lucide-react';
import {useState} from 'react';
import {Link, NavLink} from 'react-router-dom';

const NAV_ITEMS = [
  {to: '/', label: 'HOME', end: true},
  {to: '/movies', label: 'MOVIES'},
  {to: '/trailers', label: 'TRAILERS'},
  {to: '/songs', label: 'SONGS'},
  {to: '/awards', label: 'AWARDS'},
  {to: '/about', label: 'ABOUT'},
  {to: '/fan-identity', label: 'FAN IDENTITY'},
];

export function Navbar({onOpenSearch}: {onOpenSearch: () => void}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#D4AF37]/20 bg-[#070709]/92 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 font-display text-sm font-bold tracking-[0.14em] text-[#D4AF37] whitespace-nowrap shrink-0 transition-colors hover:text-[#F0CF65] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] sm:text-base"
        >
          <span aria-hidden="true">🐯</span>
          <span>YOUNG TIGER NTR</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-xs font-semibold tracking-[0.12em] text-[#B8B5AE]"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({isActive}) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] ${
                  isActive
                    ? 'text-[#D4AF37] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-gradient-to-r after:from-[#D4AF37] after:to-[#C84B52]'
                    : ''
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-[#141419] px-3.5 py-1.5 text-xs font-semibold text-[#F4F3EF] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#D4AF37] hover:bg-[#1C1C24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
          >
            <Search className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-white/10 text-[#F4F3EF] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#0D0D10] px-6 py-4 lg:hidden"
        >
          <div className="grid gap-1 sm:grid-cols-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({isActive}) =>
                  `rounded-lg px-3 py-2.5 text-xs font-semibold tracking-[0.14em] transition-colors ${
                    isActive
                      ? 'bg-[#D4AF37]/15 text-[#D4AF37]'
                      : 'text-[#C8C5BE] hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
