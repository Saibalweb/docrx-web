import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePrescription } from '@/hooks/usePrescription';
import { ArrowRight, HeartPulse } from 'lucide-react';

interface MedicalHistoryFormProps {
  onNext?: () => void;
}

export function MedicalHistoryForm({ onNext }: MedicalHistoryFormProps) {
  const { payload, updateMedicalHistory } = usePrescription();
  const mh = payload.patientDetails.medicalHistory || {};

  const historyFields = [
    ['chronicDisease', 'Chronic Disease', 'e.g. Diabetes, Hypertension'],
    ['allergy', 'Allergy', 'e.g. Penicillin, Peanuts'],
    ['familyDisease', 'Family Disease', 'e.g. Heart Disease running in family'],
    ['previousSurgery', 'Previous Surgery', 'e.g. Appendectomy in 2021'],
    ['socialHistory', 'Social History', 'e.g. Non-smoker, occasional alcohol'],
    ['drugHistory', 'Drug History', 'e.g. Taking Metformin 500mg daily'],
  ];

  return (
    <div className="bg-white rounded-xl p-8 border border-outline-variant shadow-sm transition-all hover:border-primary/30">
      <div className="flex justify-between items-center mb-6 border-b border-outline-variant/30 pb-4">
        <h3 className="text-xl font-bold text-on-surface">Medical History</h3>
        <HeartPulse className="h-5 w-5 text-primary" />
      </div>

      <div className="space-y-6">
        {historyFields.map(([key, label, placeholder]) => (
          <div key={key}>
            <Label htmlFor={key} className="block text-label-md font-bold text-on-surface-variant mb-2">{label}</Label>
            <Input
              id={key}
              className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all placeholder:text-outline/50 bg-white"
              placeholder={placeholder}
              value={(mh as any)[key] || ''}
              onChange={(e) => updateMedicalHistory({ [key]: e.target.value } as any)}
            />
          </div>
        ))}

        {onNext && (
          <div className="pt-4 border-t border-outline-variant/30">
            <button
              onClick={onNext}
              className="w-full h-14 bg-primary-container text-white font-bold rounded-xl hover:bg-primary transition-all active:scale-95 shadow-md flex items-center justify-center gap-2"
              type="button"
            >
              Continue to Investigation
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
