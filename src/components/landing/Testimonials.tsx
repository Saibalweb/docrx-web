const TESTIMONIALS = [
  {
    quote:
      "The real-time side-by-side preview transformed my OPD hours. I finish 45 patient prescriptions an hour without rushing, and patients constantly compliment how clean and readable the dosage instructions are.",
    initials: "SK",
    initialsClass: "bg-brand-500",
    name: "Dr. Saibal Kole",
    role: "Senior Cardiologist, MedCity",
  },
  {
    quote:
      "The patient search autocomplete alone saves our clinic hours each day. Typing two letters brings up their entire demographic profile and previous visits instantly.",
    initials: "SJ",
    initialsClass: "bg-cyan-600",
    name: "Dr. Sarah Jenkins",
    role: "Internal Medicine Consultant",
  },
  {
    quote:
      "We switched from a bloated hospital EHR to DocRx specifically for prescribing. It is lightweight, instantly responsive on both desktop and mobile, and completely reliable.",
    initials: "JW",
    initialsClass: "bg-slate-800",
    name: "Dr. James Wilson",
    role: "Cardiology Clinic Director",
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Trusted by 2,000+ Specialists
          </h2>
          <p className="text-slate-600 mt-2 text-base">
            Hear how DocRx speeds up daily OPD and inpatient consultations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="p-6 rounded-2xl bg-[#f8fafc] border border-slate-200/80 flex flex-col justify-between"
            >
              <p className="text-slate-700 text-sm leading-relaxed mb-6">"{t.quote}"</p>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-200/60">
                <div
                  className={`w-10 h-10 rounded-full ${t.initialsClass} text-white font-bold flex items-center justify-center text-sm`}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{t.name}</p>
                  <p className="text-[11px] text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
