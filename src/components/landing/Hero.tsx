import { CirclePlay, PenLine, SquarePen, UserSearch } from "lucide-react";
import { NavLink } from "react-router-dom";

const MOCKUP_IMAGE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAOaJ9nJQq4QFiu01UvkdBoy5YrBng8EkF3GISm9bPPA_-S5UPyIkdSi6btOLEovpcfWsZDhqnsfxM5z-lsdYnbLjORAekE9hc0rU4Y7Fr3KaZ8l4W4ldLY1tYqYmC_6ljVSLFcGi5tJoTAf-SZ8LXFOEpgRF57b-ABNjcFK3Yp0H-TJfSJObsSjicNeEygdGuBBuVad8E75mGtbBktBwylR7WtANWNozlQwNTWB90P2ta1G0v7zXLZbg";

const Hero = () => {
  return (
    <section className="relative pt-12 pb-20 lg:pb-28 overflow-hidden grid-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Value proposition tag */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-xs font-semibold text-slate-700">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Next-Gen Prescription Engine 2.4</span>
            <span className="text-slate-300">|</span>
            <span className="text-brand-500 font-bold">15-Second Rx Creation</span>
          </div>
        </div>

        {/* Headline */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-6">
            Write clinical prescriptions{" "}
            <span className="bg-gradient-to-r from-brand-600 via-brand-500 to-cyan-600 bg-clip-text text-transparent">
              with zero friction &amp; live accuracy
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 font-normal leading-relaxed">
            DocRx turns complex medication drafting into an effortless, structured workflow. Type
            faster with instant patient autocomplete, automated dosage schedules, and real-time
            document preview.
          </p>

          {/* CTA row */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <NavLink
              to="/create"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-base shadow-lg shadow-brand-500/30 transition-all hover:scale-[1.02]"
            >
              <SquarePen className="w-5 h-5" />
              <span>Try Prescription Creator</span>
            </NavLink>
            <a
              href="#live-preview"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-base shadow-sm transition-all"
            >
              <CirclePlay className="w-5 h-5 text-slate-500" />
              <span>Watch 2-Min Interactive Demo</span>
            </a>
          </div>

          {/* Social proof stats */}
          <div className="mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-4 max-w-2xl mx-auto text-center">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">85%</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Faster Than Paper Rx</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">500k+</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Prescriptions Generated</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">100%</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">Legible &amp; Compliant</p>
            </div>
          </div>
        </div>

        {/* Hero visual: browser mockup */}
        <div className="relative max-w-5xl mx-auto mt-12">
          <div className="absolute -inset-4 bg-gradient-to-tr from-brand-500/20 via-cyan-400/10 to-transparent rounded-3xl blur-2xl -z-10" />

          <div className="rounded-2xl border border-slate-200/80 bg-white p-3 sm:p-5 shadow-2xl shadow-slate-900/10 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 px-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold text-slate-400 ml-2">
                  docrx.health/creator/draft-8921
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-brand-600 bg-brand-50 px-3 py-1 rounded-md">
                <span className="w-2 h-2 rounded-full bg-brand-500" />
                Live Synchronization Active
              </div>
            </div>

            {/* Preview image with floating pills */}
            <div className="relative rounded-xl overflow-hidden shadow-inner border border-slate-100">
              <img
                src={MOCKUP_IMAGE}
                alt="DocRx Prescription Creator Interface Mockup"
                className="w-full h-auto object-cover max-h-[540px]"
              />

              <div className="absolute bottom-6 left-6 hidden lg:flex items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-xl border border-slate-200/80 shadow-float">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <UserSearch className="w-5 h-5" />
                </div>
                <div className="text-left pr-3">
                  <p className="text-xs font-bold text-slate-800">Instant Patient Matching</p>
                  <p className="text-[11px] text-slate-500">Sub-second demographic fill</p>
                </div>
              </div>

              <div className="absolute top-6 right-6 hidden lg:flex items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-xl border border-slate-200/80 shadow-float">
                <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                  <PenLine className="w-5 h-5" />
                </div>
                <div className="text-left pr-3">
                  <p className="text-xs font-bold text-slate-800">Tamper-Proof Digital Signature</p>
                  <p className="text-[11px] text-slate-500">Instant pharmacy verification</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
