import {ArrowRight, Camera, Download, Film, Heart, RotateCcw, ShieldCheck} from 'lucide-react';
import {motion, useReducedMotion} from 'motion/react';
import {useEffect, useRef, useState, type ChangeEvent} from 'react';
import {Link} from 'react-router-dom';

const DEFAULT_PORTRAIT = '/src/assets/images/bharath_fan_portrait_1797051868418.jpg';
const BACKDROP_IMAGE = '/src/assets/images/fan_tribute_backdrop_1797051868470.jpg';
const STORAGE_KEY = 'bharath_fan_portrait_custom';

interface FanIdentityCardProps {
  variant?: 'home' | 'page';
  onDownloadPass?: (portraitSrc: string) => void;
  downloadingPass?: boolean;
}

const CREDENTIALS = [
  {label: 'Name', value: 'BHARATH'},
  {label: 'Identity', value: 'PROUD NTR FAN'},
  {label: 'Fan Community', value: 'VUYYURU NTR FANS'},
  {label: 'Favourite Star', value: 'YOUNG TIGER NTR'},
];

export function FanIdentityCard({
  variant = 'home',
  onDownloadPass,
  downloadingPass = false,
}: FanIdentityCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [customPortrait, setCustomPortrait] = useState<string | null>(null);
  const [portraitError, setPortraitError] = useState(false);
  const [backdropError, setBackdropError] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setCustomPortrait(saved);
      }
    } catch {
      // Ignore storage access issues
    }
  }, []);

  const activePortrait = customPortrait || DEFAULT_PORTRAIT;

  const handlePhotoSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (!result) return;
      setPortraitError(false);
      setCustomPortrait(result);
      try {
        localStorage.setItem(STORAGE_KEY, result);
      } catch {
        // Ignore storage quota overflow; preview still renders in state
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRestorePortrait = () => {
    setCustomPortrait(null);
    setPortraitError(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access issues
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const HeadingTag = variant === 'page' ? 'h1' : 'h2';

  return (
    <motion.section
      aria-label="Special Personal Fan Identity – Bharath"
      initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
      whileInView={prefersReducedMotion ? undefined : {opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.15}}
      transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
      className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/40 bg-[#070709] shadow-2xl shadow-black/80"
    >
      {/* Premium NTR-Inspired Black, Gold & Red Backdrop */}
      {!backdropError && (
        <img
          src={BACKDROP_IMAGE}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBackdropError(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#070709]/95 via-[#09070B]/84 to-[#22070C]/92"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(212,175,55,0.16),transparent_48%),radial-gradient(circle_at_85%_80%,rgba(163,32,41,0.28),transparent_52%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3D673] to-transparent opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#C84B52] to-transparent opacity-75"
      />

      <div className="relative z-10 grid items-stretch gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-12">
        {/* Left: Dedicated Fan Profile Photograph */}
        <motion.div
          initial={prefersReducedMotion ? false : {opacity: 0, scale: 0.98}}
          whileInView={prefersReducedMotion ? undefined : {opacity: 1, scale: 1}}
          viewport={{once: true, amount: 0.2}}
          transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
          className="flex flex-col justify-between lg:col-span-4"
        >
          <div className="relative flex-1 overflow-hidden rounded-2xl border border-[#D4AF37]/45 bg-[#0B0A0E] p-2.5 shadow-[0_0_50px_rgba(212,175,55,0.12)]">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#110D10]">
              {!portraitError ? (
                <img
                  src={activePortrait}
                  alt="Bharath – Proud Fan of Young Tiger NTR"
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitError(true)}
                  className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1F150B] via-[#0B0A0E] to-[#23090E] p-6 text-center">
                  <span className="font-display text-5xl font-bold text-[#F0CF65]">B</span>
                  <p className="mt-3 font-display text-sm font-bold tracking-[0.18em] text-[#F4F3EF]">
                    BHARATH
                  </p>
                  <p className="mt-1 text-xs tracking-[0.16em] text-[#C84B52]">VUYYURU NTR FANS</p>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/25 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[11px] font-bold tracking-[0.2em] text-[#F0CF65]">
                  BHARATH FAN OF NTR
                </p>
                <p className="mt-0.5 text-xs font-medium tracking-[0.14em] text-[#E5E2DA]">
                  VUYYURU NTR FANS
                </p>
              </div>
            </div>

            {variant === 'page' && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoSelect}
                  aria-label="Upload personal fan profile photograph"
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#141216] px-3 py-2 text-xs font-semibold text-[#F0CF65] whitespace-nowrap transition-colors hover:border-[#D4AF37] hover:bg-[#1E1A20]"
                >
                  <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{customPortrait ? 'Change Photo' : 'Upload Your Photo'}</span>
                </button>
                {customPortrait && (
                  <button
                    type="button"
                    onClick={handleRestorePortrait}
                    aria-label="Restore studio portrait"
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#121116] px-3 py-2 text-xs font-medium text-[#C8C5BE] whitespace-nowrap transition-colors hover:border-[#C84B52] hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* Right: Glowing Cinematic Typography & Dedicated Fan Identity Card */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold tracking-[0.22em]">
              <span className="text-[#E05860] text-crimson-glow">BHARATH FAN OF NTR</span>
              <span className="text-[#D4AF37]/60" aria-hidden="true">
                ·
              </span>
              <span className="text-[#F0CF65]">FOREVER A YOUNG TIGER FAN</span>
            </div>

            <HeadingTag className="mt-3 font-display text-3xl font-bold leading-[1.12] tracking-wide sm:text-4xl lg:text-5xl">
              <span className="text-gold-gradient animate-gold-sheen text-gold-glow">
                BHARATH – PROUD FAN OF YOUNG TIGER NTR
              </span>
            </HeadingTag>

            {/* Emotional Pull Quote with Editorial Hairline Dividers */}
            <blockquote className="mt-6 border-y border-[#D4AF37]/25 py-4">
              <p className="font-display text-lg font-semibold italic leading-relaxed tracking-wide text-[#F7F4EC] sm:text-xl">
                “NTR IS NOT JUST AN ACTOR, HE IS AN EMOTION.”
              </p>
            </blockquote>
          </div>

          {/* Dedicated Fan Identity Card Specimen */}
          <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#0C0B10]/90 backdrop-blur-sm">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#D4AF37]">
                <ShieldCheck className="h-4 w-4 text-[#C84B52]" aria-hidden="true" />
                <span>OFFICIAL FAN IDENTITY CARD</span>
              </span>
              <span className="font-mono text-xs font-semibold tabular-nums tracking-widest text-[#9A968E]">
                ID · NTR-VUY-01
              </span>
            </div>

            <dl className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              {CREDENTIALS.map((item, idx) => (
                <div
                  key={item.label}
                  className={`px-5 py-4 ${idx >= 2 ? 'sm:border-t sm:border-white/10' : ''} ${
                    idx % 2 === 0 ? 'sm:border-l-0' : ''
                  }`}
                >
                  <dt className="text-[11px] font-semibold tracking-[0.18em] text-[#9A968E] uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-1 font-display text-base font-bold tracking-[0.08em] text-[#F4F3EF] sm:text-lg">
                    {item.label === 'Name' ? (
                      <span className="text-[#F3D673]">{item.value}</span>
                    ) : item.label === 'Fan Community' ? (
                      <span className="text-[#E0646C]">{item.value}</span>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Special Signature & Actions */}
          <div className="flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-center gap-2 font-display text-sm font-bold tracking-[0.16em] text-[#F3D673] text-gold-glow">
              <Heart className="h-4 w-4 fill-[#C84B52] text-[#C84B52] shrink-0" aria-hidden="true" />
              <span>DESIGNED WITH LOVE FOR NTR ❤️</span>
            </p>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {variant === 'home' ? (
                <>
                  <Link
                    to="/fan-identity"
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#A32029] to-[#C84B52] px-4 py-2 text-xs font-bold tracking-wider text-white whitespace-nowrap shadow-lg shadow-[#A32029]/30 transition-transform duration-150 hover:scale-[1.02] hover:from-[#B8252F] hover:to-[#D9565E]"
                  >
                    <span>Open Fan Identity</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/movies"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#141319] px-4 py-2 text-xs font-semibold text-[#F0CF65] whitespace-nowrap transition-colors hover:border-[#D4AF37] hover:bg-[#1C1A22]"
                  >
                    <Film className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Explore Filmography</span>
                  </Link>
                </>
              ) : (
                <>
                  {onDownloadPass && (
                    <button
                      type="button"
                      disabled={downloadingPass}
                      onClick={() => onDownloadPass(activePortrait)}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#E6C356] px-4 py-2 text-xs font-bold tracking-wider text-[#070709] whitespace-nowrap transition-transform duration-150 hover:scale-[1.02] disabled:opacity-60"
                    >
                      <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{downloadingPass ? 'Preparing Card...' : 'Download Fan Card'}</span>
                    </button>
                  )}
                  <Link
                    to="/movies"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#C84B52]/65 bg-[#1B0B0E] px-4 py-2 text-xs font-semibold text-[#F4F3EF] whitespace-nowrap transition-colors hover:border-[#E05860] hover:bg-[#291015]"
                  >
                    <Film className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                    <span>Explore NTR Movies</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
