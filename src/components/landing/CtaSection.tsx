import { CalendarClock, Check, Rocket } from "lucide-react";
import { NavLink } from "react-router-dom";
import { toast } from "sonner";

const GUARANTEES = ["No credit card needed", "HIPAA & Clinical Data Compliant", "Setup in under 60 seconds"];

const CtaSection = () => {
  const handleSchedule = () => {
    toast.info("Clinic onboarding request received", {
      description: "Our team will reach out within 24 hours to schedule your session.",
    });
  };

  return (
    <section id="demo" className="py-20 bg-brand-700 text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 grid-bg" />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 text-brand-100 text-xs font-semibold mb-4 backdrop-blur-sm">
          Start Creating Prescriptions Today
        </span>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-6">
          Ready to supercharge your prescription speed?
        </h2>
        <p className="text-brand-100 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          Join thousands of modern clinics delivering safer, faster, and clearer prescriptions. No
          installation required — runs directly in your browser.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <NavLink
            to="/signup"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-brand-700 font-bold text-base shadow-xl hover:bg-brand-50 transition-all hover:scale-105"
          >
            <Rocket className="w-5 h-5" />
            <span>Open Free Prescription Creator</span>
          </NavLink>
          <button
            onClick={handleSchedule}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-brand-600/80 hover:bg-brand-600 text-white font-semibold text-base border border-white/20 transition-all"
          >
            <CalendarClock className="w-5 h-5" />
            <span>Schedule Clinic Onboarding</span>
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-brand-100">
          {GUARANTEES.map((item) => (
            <span key={item} className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
