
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

  const inputClass =
    "w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all placeholder:text-outline/50 bg-white";

  return (
    <div className="space-y-6">
      <Button
        variant="link"
        type="button"
        onClick={() => setShowForm(!showForm)}
        className="text-primary text-base font-semibold p-0 h-auto"
      >
        + Add Address
      </Button>

      {showForm && (
        <div className="space-y-5 border border-outline-variant rounded-xl p-5 bg-white shadow-sm">
          <div>
            <Label htmlFor="dispensaryName" className="block text-label-md font-bold text-on-surface-variant mb-2">
              Dispensary Name
            </Label>
            <Input
              id="dispensaryName"
              className={inputClass}
              name="dispensaryName"
              value={form.dispensaryName}
              onChange={handleChange}
              placeholder="e.g. JivanSeva Clinic"
            />
          </div>

          <div>
            <Label htmlFor="streetName" className="block text-label-md font-bold text-on-surface-variant mb-2">
              Street Name
            </Label>
            <Input
              id="streetName"
              className={inputClass}
              name="streetName"
              value={form.streetName}
              onChange={handleChange}
              placeholder="e.g. Bargachia"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city" className="block text-label-md font-bold text-on-surface-variant mb-2">
                City
              </Label>
              <Input
                id="city"
                className={inputClass}
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Bargachia"
              />
            </div>
            <div>
              <Label htmlFor="state" className="block text-label-md font-bold text-on-surface-variant mb-2">
                State
              </Label>
              <Input
                id="state"
                className={inputClass}
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="e.g. West Bengal"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="postal" className="block text-label-md font-bold text-on-surface-variant mb-2">
              Postal Code
            </Label>
            <Input
              id="postal"
              className={inputClass}
              name="postal"
              value={form.postal}
              onChange={handleChange}
              placeholder="e.g. 711404"
            />
          </div>

          <div>
            <Label className="block text-label-md font-bold text-on-surface-variant mb-3">Practice Days</Label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day) => (
                <label
                  key={day}
                  className="flex items-center gap-2 px-3 h-10 rounded-lg border border-outline-variant bg-white cursor-pointer transition-colors hover:border-primary/40 has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                >
                  <input
                    type="checkbox"
                    checked={form.practiceDays.includes(day)}
                    onChange={() => handleDayToggle(day)}
                    className="accent-primary h-4 w-4"
                  />
                  <span className="text-body-md font-medium text-on-surface">{day}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <Label className="block text-label-md font-bold text-on-surface-variant mb-2">Practice Hours</Label>
            <div className="flex gap-3">
              <div className="flex-1">
                <Input
                  className={inputClass}
                  name="startTime"
                  value={form.practiceHours.startTime}
                  onChange={handleHoursChange}
                  placeholder="Start Time"
                />
              </div>
              <span className="self-center text-on-surface-variant font-semibold">—</span>
              <div className="flex-1">
                <Input
                  className={inputClass}
                  name="endTime"
                  value={form.practiceHours.endTime}
                  onChange={handleHoursChange}
                  placeholder="End Time"
                />
              </div>
            </div>
          </div>

          <Button type="button" onClick={handleAdd} disabled={adding} className="w-full h-12 rounded-xl font-bold">
            {adding ? 'Adding...' : 'Add Address'}
          </Button>
        </div>
      )}

      <div className="space-y-4">
        {addresses.map((a, i) => (
          <div key={i} className="border border-outline-variant rounded-xl p-5 bg-white shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center">
                <span className="w-3 h-3 rounded-full bg-primary/60"></span>
              </span>
              <span className="font-semibold text-lg text-on-surface">{a.dispensaryName}</span>
            </div>
            <div className="text-body-md text-on-surface-variant">{a.streetName}</div>
            <div className="text-body-md text-on-surface-variant">{a.city}, {a.state}-{a.postal}</div>
            <div className="text-body-md text-on-surface-variant">{a.practiceDays.join(' ')}</div>
            <div className="text-body-md text-on-surface-variant">{a.practiceHours.startTime} - {a.practiceHours.endTime}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
