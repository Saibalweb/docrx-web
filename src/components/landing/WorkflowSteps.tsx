const STEPS = [
  {
    number: "01",
    numberClass: "bg-brand-500",
    title: "Basic & Identity",
    description:
      "Autocomplete patient records, auto-compute age, and register new contacts via keyboard shortcuts (Cmd+N).",
    tag: "Search 'Ram' Autocomplete",
    tagClass: "text-brand-600 bg-brand-50",
  },
  {
    number: "02",
    numberClass: "bg-slate-800",
    title: "Chief Complaint",
    description:
      "One-tap common clinical symptoms (Chest discomfort, Hypertension) with quick time-duration tags.",
    tag: "Smart Diagnosis Tags",
    tagClass: "text-slate-700 bg-slate-100",
  },
  {
    number: "03",
    numberClass: "bg-slate-800",
    title: "Medical History",
    description:
      "Instant drug-allergy warnings and chronic condition tracking with cross-visit comparative summaries.",
    tag: "Allergy Safeguard",
    tagClass: "text-rose-700 bg-rose-50",
  },
  {
    number: "04",
    numberClass: "bg-slate-800",
    title: "Investigation",
    description:
      "Order lab panels (ECG, Lipid Profile, HbA1c) directly into the prescription instructions.",
    tag: "Lab Panel Linking",
    tagClass: "text-indigo-700 bg-indigo-50",
  },
  {
    number: "05",
    numberClass: "bg-emerald-600",
    title: "Medicine Dosage",
    description:
      "Pick formulations, set timing codes (1-0-1, Before Meals), duration pills, and auto-calculate total tablet counts.",
    tag: "1-0-1 Dosage Logic",
    tagClass: "text-emerald-700 bg-emerald-50",
  },
];

const WorkflowSteps = () => {
  return (
    <section id="creator-flow" className="py-20 bg-white border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-500 bg-brand-50 px-3 py-1 rounded-full border border-brand-100">
            Engineered for Clinical Speed
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 tracking-tight">
            The 5-Step Fluid Prescription Workflow
          </h2>
          <p className="text-slate-600 mt-3 text-base sm:text-lg">
            No tedious multi-tab navigation. Build end-to-end medical orders in a single, continuous
            consultation flow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 lg:gap-6">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-[#f8fafc] p-6 rounded-2xl border border-slate-200/80 hover:border-brand-300 transition-all hover:shadow-subtle group"
            >
              <div
                className={`w-10 h-10 rounded-xl ${step.numberClass} text-white flex items-center justify-center font-black text-sm mb-4 group-hover:scale-105 transition-transform`}
              >
                {step.number}
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-2">{step.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed mb-3">{step.description}</p>
              <span
                className={`inline-flex items-center text-[11px] font-semibold ${step.tagClass} px-2 py-0.5 rounded`}
              >
                {step.tag}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WorkflowSteps;
