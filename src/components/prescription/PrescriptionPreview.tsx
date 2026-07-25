import { Card, CardContent } from '@/components/ui/card';
import type { PrescriptionPayload } from '@/types/prescription';
import type { DBAddressItem } from '@/services/profileService';
import { Calendar, ClipboardList, Eye, HeartPulse, Pill, TestTubes } from 'lucide-react';

interface PrescriptionPreviewProps {
  data: PrescriptionPayload;
  selectedAddress?: DBAddressItem | null;
}

export function PrescriptionPreview({ data, selectedAddress }: PrescriptionPreviewProps) {
  const p = data;

  // Format current date
  const dateOptions: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
  const formattedDate = new Date().toLocaleDateString('en-US', dateOptions);

  return (
    <Card className="sticky top-20 border-2 border-primary/10 rounded-xl overflow-hidden shadow-md bg-white">
      {/* Preview Header Banner */}
      <div className="bg-primary px-8 py-4 flex justify-between items-center text-white">
        <div className="flex items-center gap-2">
          <Eye className="h-5 w-5 text-white/80" />
          <h4 className="font-bold text-sm uppercase tracking-wider">Prescription Preview</h4>
        </div>
        <span className="text-[10px] bg-white/20 px-2 py-1 rounded text-white font-bold tracking-wider">DRAFT</span>
      </div>

      <CardContent className="p-8 space-y-6">
        {/* Doctor Identity Header */}
        <div className="flex justify-between items-start border-b border-outline-variant/30 pb-6">
          <div>
            <h3 className="text-2xl font-bold text-primary">Dr. Saibal Kole</h3>
            <p className="text-sm text-on-surface-variant font-medium">MBBS, MD (Medicine) • Internal Medicine</p>
            <p className="text-xs text-outline font-semibold mt-1">Reg No: 89491</p>
          </div>
          <div className="text-right text-xs text-on-surface-variant flex flex-col gap-1 items-end shrink-0">
            <span className="flex items-center gap-1 font-semibold">
              <Calendar className="h-3.5 w-3.5 text-primary/70" />
              {formattedDate}
            </span>
            <span className="text-[10px] text-outline font-bold">Rx ID: #DOC-8921</span>
          </div>
        </div>

        {/* Patient Identity Info Grid */}
        <div className="grid grid-cols-2 gap-y-4 gap-x-6 pb-6 border-b border-dashed border-outline-variant">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-outline">Patient Name</span>
            <p className="text-[15px] font-bold text-on-surface truncate">{p.patientDetails.name || '—'}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-outline">Age / Gender</span>
            <p className="text-[15px] font-bold text-on-surface truncate">
              {p.patientDetails.age ? `${p.patientDetails.age} Years` : '—'} / {p.patientDetails.gender ? (p.patientDetails.gender.charAt(0).toUpperCase() + p.patientDetails.gender.slice(1)) : '—'}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-outline">Weight</span>
            <p className="text-[15px] font-bold text-on-surface truncate">{p.patientDetails.weight ? `${p.patientDetails.weight} kg` : '— kg'}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-outline">Phone</span>
            <p className="text-[15px] font-bold text-on-surface truncate">{p.patientDetails.MobileNo ? `+91 ${p.patientDetails.MobileNo}` : '—'}</p>
          </div>
        </div>

        {/* Dynamic Medical details */}
        <div className="space-y-6">
          {/* Chief Complaint Section */}
          <div className="flex gap-3">
            <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center text-primary shrink-0">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h5 className="text-[11px] font-bold text-primary uppercase tracking-wider mb-1.5">Chief Complaint (C/C)</h5>
              {p.prescribePatient.cheifComplaint && p.prescribePatient.cheifComplaint.length > 0 ? (
                <p className="text-sm font-semibold text-on-surface">{p.prescribePatient.cheifComplaint.join(', ')}</p>
              ) : (
                <div className="h-4 w-2/3 bg-surface-container rounded animate-pulse"></div>
              )}
            </div>
          </div>

          {/* Medical History Section */}
          {p.patientDetails.medicalHistory && Object.values(p.patientDetails.medicalHistory).some(v => v) ? (
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center text-primary shrink-0">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h5 className="text-[11px] font-bold text-primary uppercase tracking-wider mb-1.5">Medical History (M/H)</h5>
                <div className="grid grid-cols-2 gap-2 text-xs text-on-surface-variant font-medium">
                  {p.patientDetails.medicalHistory.chronicDisease && <p><span className="text-outline font-bold">Chronic:</span> {p.patientDetails.medicalHistory.chronicDisease}</p>}
                  {p.patientDetails.medicalHistory.allergy && <p><span className="text-outline font-bold">Allergies:</span> {p.patientDetails.medicalHistory.allergy}</p>}
                  {p.patientDetails.medicalHistory.familyDisease && <p><span className="text-outline font-bold">Family:</span> {p.patientDetails.medicalHistory.familyDisease}</p>}
                  {p.patientDetails.medicalHistory.previousSurgery && <p><span className="text-outline font-bold">Surgeries:</span> {p.patientDetails.medicalHistory.previousSurgery}</p>}
                  {p.patientDetails.medicalHistory.socialHistory && <p><span className="text-outline font-bold">Social:</span> {p.patientDetails.medicalHistory.socialHistory}</p>}
                  {p.patientDetails.medicalHistory.drugHistory && <p><span className="text-outline font-bold">Previous Drugs:</span> {p.patientDetails.medicalHistory.drugHistory}</p>}
                </div>
              </div>
            </div>
          ) : null}

          {/* Investigations Section */}
          {(p.prescribePatient.investigationNeeded?.length || p.prescribePatient.investigationDone?.length) ? (
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center text-primary shrink-0">
                <TestTubes className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h5 className="text-[11px] font-bold text-primary uppercase tracking-wider mb-1.5">Investigations & Vitals</h5>
                <div className="text-xs space-y-1 font-medium text-on-surface-variant">
                  {p.prescribePatient.investigationNeeded && p.prescribePatient.investigationNeeded.length > 0 && (
                    <p><span className="text-primary font-bold">Needed:</span> {p.prescribePatient.investigationNeeded.join(', ')}</p>
                  )}
                  {p.prescribePatient.investigationDone && p.prescribePatient.investigationDone.length > 0 && (
                    <p><span className="text-outline font-bold">Vitals:</span> {p.prescribePatient.investigationDone.join(', ')}</p>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {/* Prescribed Medicine (Rx) Section */}
          <div className="flex gap-3">
            <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center text-primary shrink-0">
              <Pill className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h5 className="text-[11px] font-bold text-primary uppercase tracking-wider mb-1.5">Prescribed Medicine (Rx)</h5>
              {p.prescribePatient.medicinePrescribed && p.prescribePatient.medicinePrescribed.length > 0 ? (
                <ol className="space-y-3 text-sm">
                  {p.prescribePatient.medicinePrescribed.map((m, i) => (
                    <li key={i} className="font-semibold text-on-surface">
                      <div className="flex justify-between">
                        <span>{i + 1}. {m.name}</span>
                        <span className="text-xs text-primary font-bold bg-primary/5 px-2 py-0.5 rounded-full">{m.frequency}</span>
                      </div>
                      <div className="text-xs text-on-surface-variant font-medium mt-0.5 flex gap-2">
                        <span>{m.timing === 'a/m' ? 'After Meal' : m.timing === 'b/m' ? 'Before Meal' : m.timing}</span>
                        <span>•</span>
                        <span>For {m.duration}</span>
                      </div>
                      {m.otherAdviseOnMedicine && <p className="text-xs text-outline font-medium italic mt-0.5">Note: {m.otherAdviseOnMedicine}</p>}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-xs font-semibold text-outline italic">Add medicines in the prescription form...</p>
              )}
            </div>
          </div>
        </div>

        {/* Extra Advice Section */}
        {p.prescribePatient.extraTreatmentAdvice && (
          <div className="bg-surface-container-low/30 border-l-4 border-primary/50 p-4 rounded-r-lg">
            <h5 className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1">Extra Advice</h5>
            <p className="text-xs font-semibold text-on-surface-variant">{p.prescribePatient.extraTreatmentAdvice}</p>
          </div>
        )}

        {/* Signature Block Footer */}
        <div className="pt-6 border-t border-outline-variant/30 flex justify-between items-end text-[10px] text-on-surface-variant">
          <div>
            {selectedAddress ? (
              <>
                <p className="font-bold">{selectedAddress.dispensaryName}</p>
                <p className="font-medium text-outline">{selectedAddress.streetName}, {selectedAddress.city}</p>
                <p className="font-medium text-outline">{selectedAddress.state} — {selectedAddress.postal}</p>
              </>
            ) : (
              <p className="font-medium text-outline italic">No chamber address selected</p>
            )}
          </div>
          <div className="text-center w-32">
            <div className="h-[1px] bg-outline-variant w-full mb-1"></div>
            <p className="font-bold text-primary">Doctor Signature</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
