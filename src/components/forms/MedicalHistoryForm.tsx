import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePrescription } from '@/store/prescriptionStore';

export function MedicalHistoryForm() {
  const { payload, updateMedicalHistory } = usePrescription();
  const mh = payload.patientDetails.medicalHistory || {};
  console.log(payload)

  return (
    <div className="space-y-4 p-2">
      {[
        ['chronicDisease', 'Chronic Disease'],
        ['allergy', 'Allergy'],
        ['familyDisease', 'Family Disease'],
        ['previousSurgery', 'Previous Surgery'],
        ['socialHistory', 'Social History'],
        ['drugHistory', 'Drug History'],
      ].map(([key, label]) => (
        <div key={key}>
          <Label htmlFor={key}>{label}</Label>
          <Input id={key} placeholder={`Please Enter ${label}`} value={(mh as any)[key] || ''} onChange={(e) => updateMedicalHistory({ [key]: e.target.value } as any)} />
        </div>
      ))}
    </div>
  );
}
