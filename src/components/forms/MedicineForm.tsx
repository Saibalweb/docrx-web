import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Pencil, Trash2, Pill, Search } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { usePrescription } from '@/hooks/usePrescription';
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
        // graceful fallback matching design system
        const fake = ['Paracetamol 650mg', 'Dolo 650mg', 'Azithromycin 500mg', 'Pantocid 40mg', 'Amoxicillin 500mg', 'Limcee 500mg']
          .filter((x) => x.toLowerCase().includes(debounced.toLowerCase()));
        setSuggestions(fake);
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }
    fetchSuggestions();
    return () => { cancelled = true; };
  }, [debounced]);

  const openDialogFor = (name: string, index?: number) => {
    if (index !== undefined) {
      const existing = payload.prescribePatient.medicinePrescribed?.[index];
      if (existing) {
        setForm({ ...existing });
      }
    } else {
      setForm({ name, frequency: '1-1-1', timing: 'a/m', duration: '2 days', otherAdviseOnMedicine: '' });
    }
    setEditingIndex(index);
    setOpen(true);
  };

  const save = () => {
    upsertMedicine(form, editingIndex);
    setOpen(false);
    setQ('');
  };

  return (
    <div className="bg-white rounded-xl p-8 border border-outline-variant shadow-sm transition-all hover:border-primary/30">
      <div className="flex justify-between items-center mb-6 border-b border-outline-variant/30 pb-4">
        <h3 className="text-xl font-bold text-on-surface">Prescribe Medicine</h3>
        <Pill className="h-5 w-5 text-primary" />
      </div>

      <div className="space-y-6">
        <div>
          <Label htmlFor="med-search" className="block text-label-md font-bold text-on-surface-variant mb-2">Search Medicine</Label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-outline h-5 w-5" />
            <Input
              id="med-search"
              placeholder="Type brand name or generic (e.g. Paracetamol)"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full h-12 pl-12 pr-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all bg-white"
            />
          </div>
          {q && (
            <div className="mt-2 rounded-lg border border-outline-variant divide-y divide-outline-variant/30 bg-white shadow-lg max-h-60 overflow-auto z-10 relative">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors"
                  onClick={() => openDialogFor(s)}
                >
                  <span className="text-primary font-bold text-sm flex items-center gap-2">
                    <Pill className="h-4 w-4 text-primary/70" />
                    {s}
                  </span>
                </button>
              ))}
              {suggestions.length === 0 && (
                <div className="px-4 py-3 text-sm text-on-surface-variant italic">No medicines found</div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-3">
          {payload.prescribePatient.medicinePrescribed?.map((m, i) => (
            <div key={i} className="rounded-xl border border-outline-variant/50 p-4 bg-surface-container-low/20 hover:bg-surface-container-low/40 transition-all flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-primary text-[15px]">{m.name}</p>
                  <p className="text-xs text-on-surface-variant/80 mt-0.5">{m.otherAdviseOnMedicine || 'No instructions'}</p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openDialogFor(m.name, i)}
                    aria-label="Edit"
                    className="h-8 w-8 text-on-surface-variant hover:text-primary hover:bg-primary/5"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteMedicine(i)}
                    aria-label="Delete"
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/5"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="bg-primary/5 text-primary border-primary/10 rounded-full font-semibold">
                  {m.frequency}
                </Badge>
                <Badge variant="secondary" className="bg-primary/5 text-primary border-primary/10 rounded-full font-semibold">
                  {m.timing === 'a/m' ? 'After Meal' : m.timing === 'b/m' ? 'Before Meal' : m.timing}
                </Badge>
                <Badge variant="secondary" className="bg-primary/5 text-primary border-primary/10 rounded-full font-semibold">
                  {m.duration}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-xl p-6 border border-outline-variant bg-white">
          <DialogHeader className="border-b border-outline-variant/30 pb-3 mb-4">
            <DialogTitle className="text-lg font-bold text-primary flex items-center gap-2">
              <Pill className="h-5 w-5 text-primary" />
              {editingIndex !== undefined ? 'Edit Dosage & Instructions' : 'Add Dosage & Instructions'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="block text-label-md font-bold text-on-surface-variant mb-2">Medicine Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all bg-white font-semibold text-primary"
                readOnly
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <Label className="block text-label-md font-bold text-on-surface-variant mb-2">Frequency</Label>
                <Input
                  placeholder="1-0-1"
                  value={form.frequency}
                  onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                  className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all bg-white"
                />
              </div>
              <div>
                <Label className="block text-label-md font-bold text-on-surface-variant mb-2">Timing</Label>
                <Input
                  placeholder="a/m or b/m"
                  value={form.timing}
                  onChange={(e) => setForm({ ...form, timing: e.target.value })}
                  className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all bg-white"
                />
              </div>
              <div>
                <Label className="block text-label-md font-bold text-on-surface-variant mb-2">Duration</Label>
                <Input
                  placeholder="e.g. 5 days"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all bg-white"
                />
              </div>
            </div>
            <div>
              <Label className="block text-label-md font-bold text-on-surface-variant mb-2">Special Instructions (optional)</Label>
              <Input
                placeholder="Take with warm water"
                value={form.otherAdviseOnMedicine || ''}
                onChange={(e) => setForm({ ...form, otherAdviseOnMedicine: e.target.value })}
                className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all bg-white"
              />
            </div>
          </div>
          <DialogFooter className="mt-6 border-t border-outline-variant/30 pt-4 flex gap-2">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="px-6 h-12 border-outline-variant rounded-lg font-bold text-on-surface-variant hover:bg-surface-container-low"
            >
              Cancel
            </Button>
            <Button
              onClick={save}
              className="px-6 h-12 bg-primary text-white rounded-lg font-bold hover:bg-primary-container transition-all active:scale-95"
            >
              Save Medicine
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
