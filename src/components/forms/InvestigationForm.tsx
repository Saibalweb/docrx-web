import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { usePrescription } from '@/store/prescriptionStore';
import { useState } from 'react';

export function InvestigationForm() {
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
    <div className="space-y-6 p-2">
      <div>
        <Label>Investigation Needed</Label>
        <div className="mt-2 flex gap-2">
          <Input value={need} onChange={(e) => setNeed(e.target.value)} placeholder="Add investigation" onKeyDown={(e) => { if (e.key==='Enter'){ e.preventDefault(); push('investigationNeeded', need); setNeed('');}}} />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {(payload.prescribePatient.investigationNeeded || []).map((i) => (
            <Badge key={i} variant="secondary" className="cursor-pointer" onClick={() => remove('investigationNeeded', i)}>{i} ×</Badge>
          ))}
        </div>
      </div>
      <div>
        <Label>Vitals (optional)</Label>
        <Input placeholder="e.g., BP 120/80, Pulse 78" value={done} onChange={(e) => setDone(e.target.value)} onKeyDown={(e) => { if (e.key==='Enter'){ e.preventDefault(); push('investigationDone', done); setDone('');}}} />
        <div className="mt-2 flex flex-wrap gap-2">
          {(payload.prescribePatient.investigationDone || []).map((i) => (
            <Badge key={i} variant="outline" className="cursor-pointer" onClick={() => remove('investigationDone', i)}>{i} ×</Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
