import {
  BadgeCheck,
  History,
  MessageSquare,
  MonitorSmartphone,
  Pill,
  Zap,
} from "lucide-react";

const FEATURES = [
  {
    icon: Zap,
    title: "Smart Autocomplete",
    text: "Search patient records by name or mobile number with real-time highlighted matches. Auto-fetches past visit histories and vital benchmarks in 200ms.",
  },
  {
    icon: Pill,
    title: "Comprehensive Drug Database",
    text: "Over 100,000+ verified brand names and generics. Pre-configured dosage patterns (1-0-1, 1-0-0) and automatic unit calculation ensure error-free compounding.",
  },
  {
    icon: History,
    title: "Instant Prescription History",
    text: "Quickly duplicate previous prescriptions for chronic patient refills in one click. Filter by patient, date range, or specific medicine.",
  },
  {
    icon: MessageSquare,
    title: "SMS & WhatsApp Delivery",
    text: "Patients receive a secure, tamper-proof link right on their smartphones. No lost slips, zero illegible handwriting inquiries from pharmacists.",
  },
  {
    icon: BadgeCheck,
    title: "Verified Doctor Profiles",
    text: "Manage practice addresses, academic degrees, and medical registrations with OTP-verified credentials, ensuring total compliance with healthcare regulations.",
  },
  {
    icon: MonitorSmartphone,
    title: "Desktop & Mobile Synchronized",
    text: "Switch effortlessly between clinic consultation desktops, tablets, and personal mobile devices with cloud draft synchronization.",
  },
];

const Features = () => {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-500 bg-brand-50 px-3 py-1 rounded-full border border-brand-100">
            Why Doctors Prefer DocRx
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 tracking-tight">
            Built specifically for the physician's mind
          </h2>
          <p className="text-slate-600 mt-3 text-base sm:text-lg">
            Traditional EHRs require 40+ clicks per prescription. DocRx reduces it to single
            keystrokes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="p-8 rounded-2xl bg-[#f8fafc] border border-slate-200/80 hover:border-brand-300 transition-all hover:shadow-subtle"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
