import { ArrowRight, Pill } from "lucide-react";
import { NavLink } from "react-router-dom";

const NAV_LINKS = [
  { label: "Creation Workflow", href: "#creator-flow" },
  { label: "Features", href: "#features" },
  { label: "Live Preview Engine", href: "#live-preview" },
  { label: "Speed & Accuracy", href: "#comparison" },
  { label: "Clinics", href: "#testimonials" },
];

const LandingNav = () => {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-md shadow-brand-500/30">
              <Pill className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black tracking-tight text-slate-900">DocRx</span>
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-600 border border-brand-100">
              Prescription Suite
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-brand-500 transition-colors">
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <NavLink
            to="/login"
            className="hidden sm:inline-flex text-sm font-semibold text-slate-700 hover:text-brand-500 px-4 py-2 transition-colors"
          >
            Sign in
          </NavLink>
          <NavLink
            to="/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm shadow-md shadow-brand-500/25 transition-all hover:-translate-y-0.5"
          >
            <span>Launch Creator</span>
            <ArrowRight className="w-4 h-4" />
          </NavLink>
        </div>
      </div>
    </header>
  );
};

export default LandingNav;
