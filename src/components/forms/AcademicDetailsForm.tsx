

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import React, { useState, useEffect } from 'react';
import {
  UG_DEGREE,
  PG_DEGREE,
  PG_SPECIALITY_MD,
  PG_SPECIALITY_MS,
  SUPER_SPECIALITY_DEGREE,
  SUPER_SPECIALITY_DM,
  SUPER_SPECIALITY_MCH,
} from '@/constants/academic';

interface AcademicDetails {
  regNo: string;
  degree: string;
  specialisation: string;
  specialisation_degree: string;
  superSpecialisation: string;
  superSpecialisation_degree: string;
  otherDetails: string;
}

interface AcademicDetailsFormProps {
  initialDetails: AcademicDetails | null;
  onSave: (details: AcademicDetails) => Promise<void> | void;
}

export function AcademicDetailsForm({ initialDetails, onSave }: AcademicDetailsFormProps) {
  const [details, setDetails] = useState<AcademicDetails>({
    regNo: '',
    degree: '',
    specialisation: '',
    specialisation_degree: '',
    superSpecialisation: '',
    superSpecialisation_degree: '',
    otherDetails: '',
  });

  const [ugSearch, setUgSearch] = useState('');
  const [pgSearch, setPgSearch] = useState('');
  const [pgSpecSearch, setPgSpecSearch] = useState('');
  const [ssDegreeSearch, setSsDegreeSearch] = useState('');
  const [ssSpecSearch, setSsSpecSearch] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialDetails) {
      setDetails(initialDetails);
    }
  }, [initialDetails]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDetails({ ...details, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(details);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const filterOptions = (options: any[], search: string) =>
    options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()) || o.name.toLowerCase().includes(search.toLowerCase()));

  // PG Speciality options depend on selected degree
  const pgSpecOptions = details.specialisation_degree === 'MD' ? PG_SPECIALITY_MD : details.specialisation_degree === 'MS' ? PG_SPECIALITY_MS : [];
  // Super Speciality options depend on selected degree
  const ssSpecOptions = details.superSpecialisation_degree === 'DM' ? SUPER_SPECIALITY_DM : details.superSpecialisation_degree === 'M.Ch' ? SUPER_SPECIALITY_MCH : [];

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="regNo" className="block text-label-md font-bold text-on-surface-variant mb-2">Registration No.</Label>
        <Input id="regNo" name="regNo" placeholder="e.g. WBMC 12345" value={details.regNo} onChange={handleChange} />
      </div>
      <div>
        <Label htmlFor="degree" className="block text-label-md font-bold text-on-surface-variant mb-2">UG Degree</Label>
        <Select value={details.degree} onValueChange={v => setDetails(d => ({ ...d, degree: v }))}>
          <SelectTrigger>
            <SelectValue placeholder="Select UG Degree" />
          </SelectTrigger>
          <SelectContent>
            <div className="px-2 py-1">
              <Input placeholder="Search..." value={ugSearch} onChange={e => setUgSearch(e.target.value)} className="mb-2" />
            </div>
            {filterOptions(UG_DEGREE, ugSearch).map(opt => (
              <SelectItem key={opt.label} value={opt.label}>{opt.label} <span className="text-xs text-muted-foreground">({opt.name})</span></SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="specialisation_degree" className="block text-label-md font-bold text-on-surface-variant mb-2">PG Degree</Label>
        <Select value={details.specialisation_degree} onValueChange={v => setDetails(d => ({ ...d, specialisation_degree: v, specialisation: '' }))}>
          <SelectTrigger>
            <SelectValue placeholder="Select PG Degree" />
          </SelectTrigger>
          <SelectContent>
            <div className="px-2 py-1">
              <Input placeholder="Search..." value={pgSearch} onChange={e => setPgSearch(e.target.value)} className="mb-2" />
            </div>
            {filterOptions(PG_DEGREE, pgSearch).map(opt => (
              <SelectItem key={opt.label} value={opt.label}>{opt.label} <span className="text-xs text-muted-foreground">({opt.name})</span></SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="specialisation" className="block text-label-md font-bold text-on-surface-variant mb-2">PG Speciality</Label>
        <Select value={details.specialisation} onValueChange={v => setDetails(d => ({ ...d, specialisation: v }))} disabled={!details.specialisation_degree}>
          <SelectTrigger>
            <SelectValue placeholder="Select PG Speciality" />
          </SelectTrigger>
          <SelectContent>
            <div className="px-2 py-1">
              <Input placeholder="Search..." value={pgSpecSearch} onChange={e => setPgSpecSearch(e.target.value)} className="mb-2" />
            </div>
            {filterOptions(pgSpecOptions, pgSpecSearch).map(opt => (
              <SelectItem key={opt.label} value={opt.label}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="superSpecialisation_degree" className="block text-label-md font-bold text-on-surface-variant mb-2">Super Speciality Degree</Label>
        <Select value={details.superSpecialisation_degree} onValueChange={v => setDetails(d => ({ ...d, superSpecialisation_degree: v, superSpecialisation: '' }))}>
          <SelectTrigger>
            <SelectValue placeholder="Select Super Speciality Degree" />
          </SelectTrigger>
          <SelectContent>
            <div className="px-2 py-1">
              <Input placeholder="Search..." value={ssDegreeSearch} onChange={e => setSsDegreeSearch(e.target.value)} className="mb-2" />
            </div>
            {filterOptions(SUPER_SPECIALITY_DEGREE, ssDegreeSearch).map(opt => (
              <SelectItem key={opt.label} value={opt.label}>{opt.label} <span className="text-xs text-muted-foreground">({opt.name})</span></SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="superSpecialisation" className="block text-label-md font-bold text-on-surface-variant mb-2">Super Speciality</Label>
        <Select value={details.superSpecialisation} onValueChange={v => setDetails(d => ({ ...d, superSpecialisation: v }))} disabled={!details.superSpecialisation_degree}>
          <SelectTrigger>
            <SelectValue placeholder="Select Super Speciality" />
          </SelectTrigger>
          <SelectContent>
            <div className="px-2 py-1">
              <Input placeholder="Search..." value={ssSpecSearch} onChange={e => setSsSpecSearch(e.target.value)} className="mb-2" />
            </div>
            {filterOptions(ssSpecOptions, ssSpecSearch).map(opt => (
              <SelectItem key={opt.label} value={opt.label}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="otherDetails" className="block text-label-md font-bold text-on-surface-variant mb-2">Other Details</Label>
        <Input id="otherDetails" name="otherDetails" placeholder="e.g. Gold Medal" value={details.otherDetails} onChange={handleChange} />
      </div>
      <Button type="button" onClick={handleSave} disabled={saving} className="mt-2">
        {saving ? 'Saving...' : 'Save Info'}
      </Button>
    </div>
  );
}
