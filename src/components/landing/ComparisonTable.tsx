import { CheckCircle2 } from "lucide-react";

const ROWS = [
  {
    dimension: "Average Drafting Time",
    traditional: "2.5 to 4.0 Minutes",
    traditionalClass: "text-slate-500",
    docrx: "15 - 30 Seconds",
  },
  {
    dimension: "Pharmacist Dispensing Errors",
    traditional: "12 - 18% illegible misreads",
    traditionalClass: "text-rose-500",
    docrx: "0% (Standardized Digital Typography)",
  },
  {
    dimension: "Repeat Refill Effort",
    traditional: "Rewrite from memory",
    traditionalClass: "text-slate-500",
    docrx: "1-Click Duplicate from History",
  },
  {
    dimension: "Patient Accessibility",
    traditional: "Easily lost paper slips",
    traditionalClass: "text-slate-500",
    docrx: "Instant SMS & Cloud Portal Link",
  },
  {
    dimension: "Keyboard Productivity",
    traditional: "Mouse-heavy form clicks",
    traditionalClass: "text-slate-500",
    docrx: "Keyboard Driven (Cmd+K, Tab, Enter)",
  },
];

const ComparisonTable = () => {
  return (
    <section id="comparison" className="py-20 bg-[#f8fafc] border-y border-slate-200/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Manual Handwriting vs. DocRx Creator
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            See how upgrading to a specialized prescription engine protects your practice.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="grid grid-cols-12 bg-slate-50/80 p-4 border-b border-slate-200 text-xs font-bold text-slate-700">
            <div className="col-span-6 sm:col-span-5">Clinical Workflow Dimension</div>
            <div className="col-span-3 sm:col-span-3 text-slate-400">
              Handwritten / Traditional EHR
            </div>
            <div className="col-span-3 sm:col-span-4 text-brand-600">DocRx Prescription Creator</div>
          </div>

          <div className="divide-y divide-slate-100 text-xs sm:text-sm">
            {ROWS.map((row) => (
              <div key={row.dimension} className="grid grid-cols-12 p-4 items-center">
                <div className="col-span-6 sm:col-span-5 font-semibold text-slate-800">
                  {row.dimension}
                </div>
                <div className={`col-span-3 sm:col-span-3 ${row.traditionalClass}`}>
                  {row.traditional}
                </div>
                <div className="col-span-3 sm:col-span-4 font-bold text-emerald-600 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {row.docrx}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ComparisonTable;
