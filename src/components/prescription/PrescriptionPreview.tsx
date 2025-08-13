import { Card, CardContent } from '@/components/ui/card';
import type { PrescriptionPayload } from '@/types/prescription';

export function PrescriptionPreview({ data }: { data: PrescriptionPayload }) {
  const p = data;
  return (
    <Card className="sticky top-20">
      <CardContent className="p-6 space-y-3">
        <div>
          <p className="font-semibold text-primary">Dr. Saibal Kole</p>
          <p className="text-sm text-muted-foreground">Mbbs, Md (Medicine)</p>
          <p className="text-sm">Reg No - 89491</p>
        </div>
        <section className="space-y-1">
          <p className="font-semibold">Basic</p>
          <div className="text-sm grid grid-cols-2 gap-x-4">
            <div>Name: {p.patientDetails.name || '-'}</div>
            <div>Age: {p.patientDetails.age ?? '-'}</div>
            <div>Gender: {p.patientDetails.gender || '-'}</div>
            <div>Weight: {p.patientDetails.weight ?? '-'}</div>
            <div className="col-span-2">Mobile No: {p.patientDetails.MobileNo ?? '-'}</div>
          </div>
        </section>
        {p.prescribePatient.cheifComplaint && p.prescribePatient.cheifComplaint.length > 0 && (
          <section>
            <p className="font-semibold">C/C:</p>
            <p className="text-sm">{p.prescribePatient.cheifComplaint.join(', ')}</p>
          </section>
        )}
        {p.patientDetails.medicalHistory && (
          <section className="space-y-1">
            <p className="font-semibold">M/H:</p>
            <div className="text-sm space-y-1">
              {p.patientDetails.medicalHistory.allergy && <p>Allergy: {p.patientDetails.medicalHistory.allergy}</p>}
              {p.patientDetails.medicalHistory.socialHistory && <p>Social: {p.patientDetails.medicalHistory.socialHistory}</p>}
              {p.patientDetails.medicalHistory.drugHistory && <p>Drug: {p.patientDetails.medicalHistory.drugHistory}</p>}
            </div>
          </section>
        )}
        {(p.prescribePatient.investigationDone?.length || p.prescribePatient.investigationNeeded?.length) ? (
          <section className="space-y-1">
            <p className="font-semibold">Investigations:</p>
            <div className="text-sm space-y-1">
              {p.prescribePatient.investigationDone && p.prescribePatient.investigationDone.length > 0 && (
                <p>Done: {p.prescribePatient.investigationDone.join(', ')}</p>
              )}
              {p.prescribePatient.investigationNeeded && p.prescribePatient.investigationNeeded.length > 0 && (
                <p>Needed: {p.prescribePatient.investigationNeeded.join(', ')}</p>
              )}
            </div>
          </section>
        ) : null}
        {p.prescribePatient.medicinePrescribed && p.prescribePatient.medicinePrescribed.length > 0 && (
          <section className="space-y-2">
            <p className="font-semibold">Rx</p>
            <ol className="space-y-2 text-sm">
              {p.prescribePatient.medicinePrescribed.map((m, i) => (
                <li key={i}>
                  <p className="font-medium">{i + 1}. {m.name}</p>
                  <p className="text-muted-foreground">{m.frequency} {m.timing} {m.duration}</p>
                  {m.otherAdviseOnMedicine && <p>{m.otherAdviseOnMedicine}</p>}
                </li>
              ))}
            </ol>
          </section>
        )}
        {p.prescribePatient.extraTreatmentAdvice && (
          <section>
            <p className="font-semibold">Extra Advice</p>
            <p className="text-sm">{p.prescribePatient.extraTreatmentAdvice}</p>
          </section>
        )}
      </CardContent>
    </Card>
  );
}
