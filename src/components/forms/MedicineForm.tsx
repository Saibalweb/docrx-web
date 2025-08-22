import { useEffect, useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { usePrescription } from '@/store/prescriptionStore';
import type { MedicineItem } from '@/types/prescription';

export function MedicineForm() {
  const { payload, upsertMedicine, deleteMedicine } = usePrescription();
  const [q, setQ] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | undefined>(undefined);
  const [form, setForm] = useState<MedicineItem>({ name: '', frequency: '1-1-1', timing: 'a/m', duration: '2 days', otherAdviseOnMedicine: '' });

  const debounced = useDebounce(q, 400);

  useEffect(() => {
    let cancelled = false;
    async function fetchSuggestions() {
      if (!debounced) { setSuggestions([]); return; }
      try {
        const url = `https://dummy-meds.example.com/search?q=${encodeURIComponent(debounced)}`; // placeholder; will be replaced by your API
        // graceful fallback
        const fake = ['Paracetamol 650mg', 'Dolop 650mg', 'Azithromycin 500mg'].filter((x) => x.toLowerCase().includes(debounced.toLowerCase()));
        setSuggestions(fake);
        // const res = await fetch(url);
        // if (!cancelled && res.ok) {
        //   const data = await res.json();
        //   setSuggestions(Array.isArray(data) ? data : []);
        // }
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }
    fetchSuggestions();
    return () => { cancelled = true; };
  }, [debounced]);

  const openDialogFor = (name: string, index?: number) => {
    setForm({ name, frequency: '1-1-1', timing: 'a/m', duration: '2 days', otherAdviseOnMedicine: '' });
    setEditingIndex(index);
    setOpen(true);
  };

  const save = () => {
    upsertMedicine(form, editingIndex);
    setOpen(false);
    setQ('');
  };

  return (
    <div className="space-y-4 p-2">
      <div>
        <Label htmlFor="med-search">Add Medicine</Label>
        <Input id="med-search" placeholder="Search medicine" value={q} onChange={(e) => setQ(e.target.value)} />
        {q && (
          <div className="mt-1 rounded-md border divide-y bg-card">
            {suggestions.map((s) => (
              <button key={s} type="button" className="w-full text-left px-3 py-2 hover:bg-muted" onClick={() => openDialogFor(s)}>
                <span className="text-primary font-medium">{s}</span>
              </button>
            ))}
            {suggestions.length === 0 && (
              <div className="px-3 py-2 text-sm text-muted-foreground">No suggestions</div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-3">
        {payload.prescribePatient.medicinePrescribed?.map((m, i) => (
          <div key={i} className="rounded-md border p-3 bg-muted/40">
            <div className="flex items-start justify-between">
              <p className="font-semibold text-primary">{m.name}</p>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" onClick={() => openDialogFor(m.name, i)} aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => deleteMedicine(i)} aria-label="Delete">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="secondary">{m.frequency}</Badge>
              <Badge variant="secondary">{m.timing}</Badge>
              <Badge variant="secondary">{m.duration}</Badge>
            </div>
            {m.otherAdviseOnMedicine && <p className="mt-2 text-sm">{m.otherAdviseOnMedicine}</p>}
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingIndex !== undefined ? 'Edit Medicine' : 'Add Medicine'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <Label>Frequency</Label>
                <Input placeholder="1-0-1" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} />
              </div>
              <div>
                <Label>Timing</Label>
                <Input placeholder="a/m" value={form.timing} onChange={(e) => setForm({ ...form, timing: e.target.value })} />
              </div>
              <div>
                <Label>Duration</Label>
                <Input placeholder="2 days" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Extra Advice</Label>
              <Input placeholder="Take with water" value={form.otherAdviseOnMedicine || ''} onChange={(e) => setForm({ ...form, otherAdviseOnMedicine: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
