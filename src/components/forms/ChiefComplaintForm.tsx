import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { usePrescription } from '@/store/prescriptionStore';

const popular = ['Vomit', 'Fever', 'Cough'];

export function ChiefComplaintForm() {
  const { payload, addChiefComplaint, removeChiefComplaint, updatePrescribe } = usePrescription();
  const [input, setInput] = useState('');

  const add = (v: string) => {
    const val = v.trim();
    if (!val) return;
    addChiefComplaint(val);
    setInput('');
  };

  return (
    <div className="space-y-4 p-2">
      <div>
        <Input
          placeholder="Please Enter Cheif Complaints"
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
        <p className="text-sm text-muted-foreground">Common Cheif Complaints</p>
        <div className="flex flex-wrap gap-2">
          {popular.map((c) => (
            <Badge key={c} variant="secondary" className="cursor-pointer" onClick={() => add(c)}>
              {c}
            </Badge>
          ))}
        </div>
      </div>
      {payload.prescribePatient.cheifComplaint && payload.prescribePatient.cheifComplaint.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {payload.prescribePatient.cheifComplaint.map((c) => (
            <Badge key={c} variant="outline" className="cursor-pointer" onClick={() => removeChiefComplaint(c)}>
              {c} ×
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
