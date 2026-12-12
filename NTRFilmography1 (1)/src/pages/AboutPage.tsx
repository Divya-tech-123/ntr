import {FanIdentityCard} from '../components/FanIdentityCard.tsx';
import {useArchive} from '../context/ArchiveContext.tsx';

export function AboutPage() {
  const {biography, loading} = useArchive();

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF37]">
          ARTIST OVERVIEW &amp; TRIBUTE
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#F4F3EF] sm:text-4xl">
          About Nandamuri Taraka Rama Rao Jr.
        </h1>
      </div>

      {loading || !biography ? (
        <div className="mt-8 h-72 animate-pulse rounded-2xl bg-[#141419]" />
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#111116] p-3">
              <div className="flex items-center justify-center overflow-hidden rounded-xl bg-[#0B0B0E]">
                <img
                  src="/assets/aistudio/image_f1dc2ea4.png"
                  alt="N. T. Rama Rao Sr. and Jr. NTR legacy tribute"
                  className="h-auto w-full max-h-[420px] object-contain object-center"
                />
              </div>
              <p className="mt-3 px-2 text-xs text-[#9A968E]">
                Continuing the illustrious Nandamuri cinema heritage from N. T. Rama Rao Sr. to
                Young Tiger Jr. NTR.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111116] p-6 space-y-4">
              <div>
                <p className="text-xs text-[#8E8A82]">Full Name</p>
                <p className="mt-0.5 text-sm font-semibold text-[#F4F3EF]">{biography.fullName}</p>
              </div>
              <div>
                <p className="text-xs text-[#8E8A82]">Popular Names</p>
                <p className="mt-0.5 text-sm font-semibold text-[#D4AF37]">
                  {biography.popularNames}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8E8A82]">Date of Birth</p>
                <p className="mt-0.5 text-sm font-semibold text-[#F4F3EF]">
                  {biography.dateOfBirth}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8E8A82]">Birthplace</p>
                <p className="mt-0.5 text-sm font-semibold text-[#F4F3EF]">
                  {biography.birthplace}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-2xl border border-white/10 bg-[#111116] p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#F0CF65]">
                  Classical Roots &amp; Early Breakthrough
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#CFCBC2]">
                  {biography.familyBackground} {biography.education}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#CFCBC2]">
                  {biography.actingDebut} {biography.earlyCareer}
                </p>
              </div>

              <div className="border-t border-white/10 pt-5">
                <h2 className="font-display text-xl font-bold text-[#F0CF65]">
                  Versatility &amp; Global Recognition
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#CFCBC2]">
                  {biography.majorPerformances}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#CFCBC2]">
                  {biography.panIndiaRecognition} {biography.internationalRecognition}
                </p>
              </div>
            </section>

            <FanIdentityCard />
          </div>
        </div>
      )}
    </div>
  );
}
