import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { usePrescription } from '@/hooks/usePrescription';
import { ArrowRight, ClipboardList } from 'lucide-react';

const popular = ['Vomit', 'Fever', 'Cough'];

interface ChiefComplaintFormProps {
  onNext?: () => void;
}

export function ChiefComplaintForm({ onNext }: ChiefComplaintFormProps) {
  const { payload, addChiefComplaint, removeChiefComplaint } = usePrescription();
  const [input, setInput] = useState('');

  const add = (v: string) => {
    const val = v.trim();
    if (!val) return;
    addChiefComplaint(val);
    setInput('');
  };

  return (
    <div className="bg-white rounded-xl p-8 border border-outline-variant shadow-sm transition-all hover:border-primary/30">
      <div className="flex justify-between items-center mb-6 border-b border-outline-variant/30 pb-4">
        <h3 className="text-xl font-bold text-on-surface">Chief Complaints</h3>
        <ClipboardList className="h-5 w-5 text-primary" />
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-label-md font-bold text-on-surface-variant mb-2">Add Complaint</label>
          <Input
            className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all bg-white"
            placeholder="Search or enter chief complaint (e.g. Fever)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                add(input);
              }
            }}
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-on-surface-variant">Common Chief Complaints</p>
          <div className="flex flex-wrap gap-2">
            {popular.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => add(c)}
                className="px-3 py-1.5 bg-surface-container hover:bg-surface-container-high text-primary font-medium rounded-full text-sm transition-colors"
              >
                + {c}
              </button>
            ))}
          </div>
        </div>

        {payload.prescribePatient.cheifComplaint && payload.prescribePatient.cheifComplaint.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-on-surface-variant">Selected Complaints</p>
            <div className="flex flex-wrap gap-2">
              {payload.prescribePatient.cheifComplaint.map((c) => (
                <Badge
                  key={c}
                  variant="outline"
                  className="cursor-pointer px-3 py-1.5 bg-primary/5 border-primary text-primary hover:bg-destructive/10 hover:text-destructive hover:border-destructive transition-all rounded-full flex items-center gap-1"
                  onClick={() => removeChiefComplaint(c)}
                >
                  {c} <span className="font-bold">×</span>
                </Badge>
              ))}
            </div>
          </div>
        )}

        {onNext && (
          <div className="pt-4 border-t border-outline-variant/30">
            <button
              onClick={onNext}
              className="w-full h-14 bg-primary-container text-white font-bold rounded-xl hover:bg-primary transition-all active:scale-95 shadow-md flex items-center justify-center gap-2"
              type="button"
            >
              Continue to Medical History
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
