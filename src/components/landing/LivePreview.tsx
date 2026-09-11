import {
  ArrowRight,
  Download,
  Eye,
  Hospital,
  Printer,
  Send,
  Share2,
  ShieldCheck,
  Smartphone,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";

const PRESCRIPTION = {
  doctor: "Dr. Saibal Kole",
  credentials: "MBBS, MD (Medicine) • Reg No: 89491",
  clinic: "City Heart Center & Research Unit",
  date: "Sep 24, 2026",
  rxId: "#DOC-8921",
  patient: "Rama Manna",
  ageGender: "25y / Female",
  contact: "+91 75989 49418",
  patientId: "#PX-10492",
  diagnosis: "Stable Angina Pectoris, Mild Hypertension",
  complaints:
    "Complaints of intermittent chest pressure during physical exertion over past 2 weeks.",
  medicines: [
    {
      name: "Atorvastatin Calcium",
      strength: "40mg",
      schedule: "1 - 0 - 0 (Night after food)",
      qty: "30 Tablets",
      duration: "30 Days",
      form: "Oral Tablet",
    },
    {
      name: "Amoxicillin & Clavulanate",
      strength: "625mg",
      schedule: "1 - 0 - 1 (Twice Daily)",
      qty: "14 Tablets",
      duration: "7 Days",
      form: "Oral Tablet",
    },
  ],
  address: "Suite 204, MedCity Tower, Central Medical District. Phone: +91 98765 43210",
};

const LivePreview = () => {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Prescription ${PRESCRIPTION.rxId}</title>
<style>body{font-family:Arial,sans-serif;max-width:700px;margin:40px auto;padding:20px;color:#0f172a}h1{color:#005eb8}table{width:100%;border-collapse:collapse;margin:16px 0}td,th{border:1px solid #e2e8f0;padding:8px;text-align:left;font-size:14px}</style>
</head><body>
<h1>${PRESCRIPTION.doctor}</h1>
<p>${PRESCRIPTION.credentials}<br>${PRESCRIPTION.clinic}<br>${PRESCRIPTION.address}</p>
<hr>
<p><strong>Date:</strong> ${PRESCRIPTION.date} &nbsp; <strong>Rx ID:</strong> ${PRESCRIPTION.rxId}</p>
<p><strong>Patient:</strong> ${PRESCRIPTION.patient} (${PRESCRIPTION.ageGender}) — ${PRESCRIPTION.contact}</p>
<h2>Diagnosis</h2>
<p><strong>${PRESCRIPTION.diagnosis}</strong><br>${PRESCRIPTION.complaints}</p>
<h2>Prescribed Medicines</h2>
<table><tr><th>Medicine</th><th>Strength</th><th>Schedule</th><th>Qty</th><th>Duration</th></tr>
${PRESCRIPTION.medicines
  .map(
    (m) =>
      `<tr><td>${m.name}</td><td>${m.strength}</td><td>${m.schedule}</td><td>${m.qty}</td><td>${m.duration}</td></tr>`,
  )
  .join("")}
</table>
<p style="margin-top:40px;text-align:right"><em>${PRESCRIPTION.doctor}</em><br>Digitally Signed</p>
</body></html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `prescription-${PRESCRIPTION.rxId.replace("#", "")}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Prescription document downloaded");
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/preview/${PRESCRIPTION.rxId.replace("#", "")}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied to clipboard");
    } catch {
      toast.error("Could not access clipboard");
    }
  };

  const handleSend = () => {
    toast.success(`Prescription sent to ${PRESCRIPTION.patient} via SMS/WhatsApp`, {
      description: `Secure link delivered to ${PRESCRIPTION.contact}`,
    });
  };

  return (
    <section id="live-preview" className="py-20 bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Copy column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100/60 text-brand-700 text-xs font-bold">
              <Eye className="w-3.5 h-3.5" />
              Live Side-by-Side Drafting
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              See the exact physical prescription appear in real-time
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Eliminate drafting blindness. As you select medications and symptoms on the input
              pane, DocRx renders the exact standardized PDF layout on the right. Zero formatting
              mistakes.
            </p>

            <div className="space-y-4 pt-2">
              {[
                {
                  icon: Printer,
                  title: "One-Click Multi-Channel Distribution",
                  text: "Print to thermal or laser printers, download signed PDF, or send direct SMS/WhatsApp to the patient's phone.",
                },
                {
                  icon: ShieldCheck,
                  title: "Doctor Registration & Digital Seals",
                  text: "Automatically stamps medical council registration numbers, clinic address, and cryptographic security tokens (SECURE ID: 884-21X).",
                },
                {
                  icon: Smartphone,
                  title: "Fully Mobile Responsive",
                  text: "Perform bedside rounds or emergency refills on iOS and Android with adapted thumb-friendly controls.",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-brand-600 shrink-0 shadow-sm">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">{item.title}</h4>
                    <p className="text-xs text-slate-500">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <a
                href="#demo"
                className="inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700"
              >
                <span>Explore live interactive preview features</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Interactive prescription card */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 sm:p-8 relative">
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start pb-6 border-b border-slate-200 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                    <Hospital className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{PRESCRIPTION.doctor}</h3>
                    <p className="text-xs text-slate-500">{PRESCRIPTION.credentials}</p>
                    <p className="text-[11px] text-brand-600 font-semibold">{PRESCRIPTION.clinic}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-1 rounded bg-slate-100 text-slate-600 text-xs font-semibold">
                    Date: {PRESCRIPTION.date}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-1 font-mono">
                    Rx ID: {PRESCRIPTION.rxId}
                  </p>
                </div>
              </div>

              {/* Patient vitals strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 bg-slate-50/70 rounded-xl px-4 mt-5 border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px] block">
                    Patient Name
                  </span>
                  <span className="font-bold text-slate-800 text-sm">{PRESCRIPTION.patient}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px] block">
                    Age / Gender
                  </span>
                  <span className="font-semibold text-slate-700">{PRESCRIPTION.ageGender}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px] block">Contact</span>
                  <span className="font-semibold text-slate-700">{PRESCRIPTION.contact}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px] block">
                    Patient ID
                  </span>
                  <span className="font-semibold text-brand-600 font-mono">
                    {PRESCRIPTION.patientId}
                  </span>
                </div>
              </div>

              {/* Diagnosis */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wide">
                  <Stethoscope className="w-4 h-4 text-brand-500" />
                  <span>Chief Complaint &amp; Diagnosis</span>
                </div>
                <div className="p-3 bg-brand-50/40 rounded-lg border border-brand-100 text-xs text-slate-700">
                  <span className="font-bold text-slate-900">Diagnosis:</span>{" "}
                  {PRESCRIPTION.diagnosis}
                  <p className="text-slate-500 text-[11px] mt-0.5">{PRESCRIPTION.complaints}</p>
                </div>
              </div>

              {/* Medicines */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black text-brand-600 italic">℞</span>
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Prescribed Medicines ({PRESCRIPTION.medicines.length} Items)
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                    Verified Safe
                  </span>
                </div>

                <div className="space-y-2.5">
                  {PRESCRIPTION.medicines.map((med) => (
                    <div
                      key={med.name}
                      className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{med.name}</span>
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                            {med.strength}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                          <span className="font-semibold text-brand-600">{med.schedule}</span>
                          <span>•</span>
                          <span>Qty: {med.qty}</span>
                          <span>•</span>
                          <span>Duration: {med.duration}</span>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-slate-400">{med.form}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer & signature */}
              <div className="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
                <div className="text-slate-400 text-[11px] text-center sm:text-left">
                  {PRESCRIPTION.address}
                  <br />
                  This prescription is digitally authenticated under Clinical Security Standards.
                </div>
                <div className="text-center sm:text-right shrink-0">
                  <div className="h-8 flex items-center justify-end font-serif italic text-base text-slate-800 font-bold border-b border-slate-300 pb-1 px-4">
                    {PRESCRIPTION.doctor}
                  </div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    Digitally Signed
                  </span>
                </div>
              </div>

              {/* Working action bar */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrint}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download PDF
                  </button>
                  <button
                    onClick={handleShare}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 flex items-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share link
                  </button>
                </div>
                <button
                  onClick={handleSend}
                  className="px-4 py-2 rounded-lg bg-brand-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-brand-500/20 hover:bg-brand-600"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send to Patient
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LivePreview;
