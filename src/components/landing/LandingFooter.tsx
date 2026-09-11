import { Pill } from "lucide-react";

const FOOTER_LINKS = [
  { label: "Prescription Creator", href: "#creator-flow" },
  { label: "Live Preview", href: "#live-preview" },
  { label: "Security & Privacy", href: "#features" },
  { label: "Doctor Support", href: "#testimonials" },
];

const LandingFooter = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center">
              <Pill className="w-4 h-4" />
            </div>
            <span className="text-white font-bold text-base tracking-tight">DocRx</span>
            <span className="text-slate-500 text-xs">
              © 2026 DocRx Health Systems. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-6">
            {FOOTER_LINKS.map((link) => (
              <a key={link.label} href={link.href} className="hover:text-white transition-colors">
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
