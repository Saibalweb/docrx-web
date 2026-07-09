import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { usePrescription } from '@/hooks/usePrescription';
import { useState } from 'react';
import { ArrowRight, TestTubes } from 'lucide-react';

interface InvestigationFormProps {
  onNext?: () => void;
}

export function InvestigationForm({ onNext }: InvestigationFormProps) {
  const { payload, updatePrescribe } = usePrescription();
  const [need, setNeed] = useState('');
  const [done, setDone] = useState('');

  const push = (field: 'investigationNeeded' | 'investigationDone', value: string) => {
    const v = value.trim();
    if (!v) return;
    const arr = new Set([...(payload.prescribePatient[field] || []), v]);
    updatePrescribe({ [field]: Array.from(arr) } as any);
  };

  const remove = (field: 'investigationNeeded' | 'investigationDone', value: string) => {
    updatePrescribe({ [field]: (payload.prescribePatient[field] || []).filter((x) => x !== value) } as any);
  };

  return (
    <div className="bg-white rounded-xl p-8 border border-outline-variant shadow-sm transition-all hover:border-primary/30">
      <div className="flex justify-between items-center mb-6 border-b border-outline-variant/30 pb-4">
        <h3 className="text-xl font-bold text-on-surface">Investigations & Vitals</h3>
        <TestTubes className="h-5 w-5 text-primary" />
      </div>

      <div className="space-y-6">
        <div>
          <Label htmlFor="need" className="block text-label-md font-bold text-on-surface-variant mb-2">Investigation Needed</Label>
          <Input
            id="need"
            value={need}
            onChange={(e) => setNeed(e.target.value)}
            placeholder="Add investigation (e.g. Blood Test, Chest X-Ray)"
            className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all placeholder:text-outline/50 bg-white"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                push('investigationNeeded', need);
                setNeed('');
              }
            }}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {(payload.prescribePatient.investigationNeeded || []).map((i) => (
              <Badge
                key={i}
                variant="secondary"
                className="cursor-pointer px-3 py-1.5 bg-primary/5 border-primary/20 text-primary hover:bg-destructive/10 hover:text-destructive transition-all rounded-full flex items-center gap-1"
                onClick={() => remove('investigationNeeded', i)}
              >
                {i} <span className="font-bold">×</span>
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <Label htmlFor="done" className="block text-label-md font-bold text-on-surface-variant mb-2">Vitals (optional)</Label>
          <Input
            id="done"
            placeholder="e.g. BP 120/80, Pulse 78, Temp 98.6F"
            value={done}
            onChange={(e) => setDone(e.target.value)}
            className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all placeholder:text-outline/50 bg-white"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                push('investigationDone', done);
                setDone('');
              }
            }}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {(payload.prescribePatient.investigationDone || []).map((i) => (
              <Badge
                key={i}
                variant="outline"
                className="cursor-pointer px-3 py-1.5 bg-neutral-50 border-outline-variant text-on-surface-variant hover:bg-destructive/10 hover:text-destructive hover:border-destructive transition-all rounded-full flex items-center gap-1"
                onClick={() => remove('investigationDone', i)}
              >
                {i} <span className="font-bold">×</span>
              </Badge>
            ))}
          </div>
        </div>

        {onNext && (
          <div className="pt-4 border-t border-outline-variant/30">
            <button
              onClick={onNext}
              className="w-full h-14 bg-primary-container text-white font-bold rounded-xl hover:bg-primary transition-all active:scale-95 shadow-md flex items-center justify-center gap-2"
              type="button"
            >
              Continue to Medicine
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
