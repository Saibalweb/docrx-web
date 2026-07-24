
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import React, { useState, useEffect } from 'react';

interface PracticeHours {
  startTime: string;
  endTime: string;
}

interface AddressItem {
  streetName: string;
  dispensaryName: string;
  city: string;
  state: string;
  postal: string;
  practiceDays: string[];
  practiceHours: PracticeHours;
}

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

interface AddressSectionProps {
  addresses: AddressItem[];
  onAddAddress: (address: AddressItem) => Promise<void> | void;
}

export function AddressSection({ addresses, onAddAddress }: AddressSectionProps) {
  const [showForm, setShowForm] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<AddressItem>({
    streetName: '',
    dispensaryName: '',
    city: '',
    state: '',
    postal: '',
    practiceDays: [],
    practiceHours: { startTime: '', endTime: '' },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDayToggle = (day: string) => {
    setForm((prev) => ({
      ...prev,
      practiceDays: prev.practiceDays.includes(day)
        ? prev.practiceDays.filter((d) => d !== day)
        : [...prev.practiceDays, day],
    }));
  };

  const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      practiceHours: {
        ...form.practiceHours,
        [e.target.name]: e.target.value,
      },
    });
  };

  const handleAdd = async () => {
    setAdding(true);
    try {
      await onAddAddress(form);
      setForm({
        streetName: '',
        dispensaryName: '',
        city: '',
        state: '',
        postal: '',
        practiceDays: [],
        practiceHours: { startTime: '', endTime: '' },
      });
      setShowForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-4">
      <Button variant="link" type="button" onClick={() => setShowForm(!showForm)} className="text-primary text-lg font-semibold">+ Add Address</Button>
      {showForm && (
        <div className="space-y-2 border rounded-lg p-4 bg-muted/40">
          <Label>Dispensary Name</Label>
          <Input name="dispensaryName" value={form.dispensaryName} onChange={handleChange} placeholder="e.g. JivanSeva Clinic" />
          <Label>Street Name</Label>
          <Input name="streetName" value={form.streetName} onChange={handleChange} placeholder="e.g. Bargachia" />
          <Label>City</Label>
          <Input name="city" value={form.city} onChange={handleChange} placeholder="e.g. Bargachia" />
          <Label>State</Label>
          <Input name="state" value={form.state} onChange={handleChange} placeholder="e.g. West Bengal" />
          <Label>Postal Code</Label>
          <Input name="postal" value={form.postal} onChange={handleChange} placeholder="e.g. 711404" />
          <Label>Practice Days</Label>
          <div className="flex flex-wrap gap-2 mb-2">
            {DAYS.map((day) => (
              <label key={day} className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.practiceDays.includes(day)}
                  onChange={() => handleDayToggle(day)}
                  className="accent-primary"
                />
                <span>{day}</span>
              </label>
            ))}
          </div>
          <Label>Practice Hours</Label>
          <div className="flex gap-2">
            <Input name="startTime" value={form.practiceHours.startTime} onChange={handleHoursChange} placeholder="Start Time e.g. 7.00 am" />
            <span className="self-center">-</span>
            <Input name="endTime" value={form.practiceHours.endTime} onChange={handleHoursChange} placeholder="End Time e.g. 4.00 pm" />
          </div>
          <Button type="button" onClick={handleAdd} disabled={adding} className="mt-2">
            {adding ? 'Adding...' : 'Add'}
          </Button>
        </div>
      )}
      <div className="space-y-4">
        {addresses.map((a, i) => (
          <div key={i} className="border rounded-lg p-4 bg-muted/40">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center">
                <span className="w-3 h-3 rounded-full bg-primary/60"></span>
              </span>
              <span className="font-semibold text-lg">{a.dispensaryName}</span>
            </div>
            <div className="text-base">{a.streetName}</div>
            <div className="text-base">{a.city}, {a.state}-{a.postal}</div>
            <div className="text-base">{a.practiceDays.join(' ')}</div>
            <div className="text-base">{a.practiceHours.startTime} - {a.practiceHours.endTime}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
