import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePrescription } from '@/hooks/usePrescription';
import { PatientDetails, type MedicalHistory } from '@/types/prescription';
import { ArrowRight, UserPlus, Loader2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useAppSelector } from '@/store/hooks';
import { useDebounce } from '@/hooks/useDebounce';
import {
  findPatientByMobile,
  searchPatientsByName,
  fetchLatestMedicalHistory,
  type DBPatient,
} from '@/services/prescriptionService';

interface BasicFormProps {
  onNext?: () => void;
}

export function BasicForm({ onNext }: BasicFormProps) {
  const { payload, updatePatient, updateMedicalHistory } = usePrescription();
  const doctorInfo = useAppSelector((state) => state.auth.userInfo);
  const [searching, setSearching] = useState(false);
  const [existingPatient, setExistingPatient] = useState<DBPatient | null>(null);
  const [medicalHistory, setMedicalHistory] = useState<MedicalHistory>({});
  const [choice, setChoice] = useState<'existing' | 'new' | null>(null);
  const lastAppliedKey = useRef<string | null>(null);

  const [nameSuggestions, setNameSuggestions] = useState<DBPatient[]>([]);
  const [showNameDropdown, setShowNameDropdown] = useState(false);
  const [nameSearching, setNameSearching] = useState(false);
  const nameContainerRef = useRef<HTMLDivElement>(null);
  const namePickedRef = useRef<DBPatient | null>(null);
  const programmaticMobileRef = useRef<string | null>(null);
  const debouncedName = useDebounce(payload.patientDetails.name, 300);

  useEffect(() => {
    const mobileStr = String(payload.patientDetails.MobileNo || '');
    if (mobileStr.length === 10 && doctorInfo?.id) {
      if (programmaticMobileRef.current === mobileStr) {
        programmaticMobileRef.current = null;
        return;
      }
      const searchPatient = async () => {
        setSearching(true);
        try {
          const res = await findPatientByMobile(doctorInfo.id, mobileStr);
          console.log('res', res);
          if (res) {
            setExistingPatient(res.patient);
            setMedicalHistory(res.medicalHistory);
            setChoice('existing');
            applyExistingPatient(res.patient, res.medicalHistory);
          } else {
            setExistingPatient(null);
            setMedicalHistory({});
            setChoice('new');
            if (payload.patientDetails.id) {
              updatePatient({ id: undefined });
            }
          }
        } catch (e) {
          console.error(e);
          setExistingPatient(null);
          setChoice(null);
        } finally {
          setSearching(false);
        }
      };
      searchPatient();
    } else {
      setExistingPatient(null);
      setMedicalHistory({});
      setChoice(null);
      if (payload.patientDetails.id && mobileStr.length < 10) {
        updatePatient({ id: undefined });
      }
    }
  }, [payload.patientDetails.MobileNo, doctorInfo?.id]);

  useEffect(() => {
    const trimmed = debouncedName.trim();
    if (trimmed.length < 2 || !doctorInfo?.id) {
      setNameSuggestions([]);
      setShowNameDropdown(false);
      return;
    }
    if (namePickedRef.current && trimmed === namePickedRef.current.name) {
      setShowNameDropdown(false);
      return;
    }
    let cancelled = false;
    const run = async () => {
      setNameSearching(true);
      try {
        const res = await searchPatientsByName(doctorInfo.id, trimmed);
        if (!cancelled) {
          setNameSuggestions(res);
          setShowNameDropdown(true);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setNameSuggestions([]);
          setShowNameDropdown(false);
        }
      } finally {
        if (!cancelled) setNameSearching(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [debouncedName, doctorInfo?.id]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (nameContainerRef.current && !nameContainerRef.current.contains(e.target as Node)) {
        setShowNameDropdown(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value;
    const picked = namePickedRef.current;
    if (picked && next.trim() !== picked.name) {
      namePickedRef.current = null;
      updatePatient({ name: next, id: undefined });
    } else {
      updatePatient({ name: next });
    }
  }

  function handlePickPatient(patient: DBPatient) {
    namePickedRef.current = patient;
    lastAppliedKey.current = null;
    setShowNameDropdown(false);
    setNameSuggestions([]);
    const mobileStr = patient.mobile_no && /^\d{10}$/.test(patient.mobile_no) ? patient.mobile_no : null;
    if (mobileStr) {
      programmaticMobileRef.current = mobileStr;
    }
    updatePatient({
      id: patient.id,
      name: patient.name,
      age: patient.age,
      weight: patient.weight || undefined,
      gender: patient.gender,
      ...(mobileStr ? { MobileNo: Number(mobileStr) } : {}),
    });
    fetchLatestMedicalHistory(patient.id)
      .then((history) => {
        if (history && Object.keys(history).length > 0) {
          updateMedicalHistory(history);
        }
      })
      .catch((e) => console.error(e));
  }

  function applyExistingPatient(patient: DBPatient, history: MedicalHistory) {
    const key = `${String(payload.patientDetails.MobileNo)}-${patient.id}`;
    if (lastAppliedKey.current === key) return;
    lastAppliedKey.current = key;
    updatePatient({
      id: patient.id,
      name: patient.name,
      age: patient.age,
      weight: patient.weight || undefined,
      gender: patient.gender,
    });
    if (history && Object.keys(history).length > 0) {
      updateMedicalHistory(history);
    }
  }

  function handleChoice(next: 'existing' | 'new') {
    setChoice(next);
    if (next === 'existing' && existingPatient) {
      applyExistingPatient(existingPatient, medicalHistory);
    } else if (next === 'new') {
      lastAppliedKey.current = null;
      namePickedRef.current = null;
      updatePatient({ id: undefined });
      updateMedicalHistory({
        chronicDisease: '',
        allergy: '',
        familyDisease: '',
        previousSurgery: '',
        socialHistory: '',
        drugHistory: '',
      });
    }
  }

  function handleNumericInput(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      let val = e.target.value;
      if (val.length > 1) {
        val = val.replace(/^0+/, '');
      }
      if (/^\d*$/.test(val)) {
        updatePatient({ [field]: val === '' ? undefined : Number(val) });
      } else if (val === '') {
        updatePatient({ [field]: undefined });
      }
    };
  }

  function getNumericValue(val: any) {
    return typeof val === 'number' && !isNaN(val) ? String(val) : '';
  }

  return (
    <div className="bg-white rounded-xl p-8 border border-outline-variant shadow-sm transition-all hover:border-primary/30">
      <div className="flex justify-between items-center mb-6 border-b border-outline-variant/30 pb-4">
        <h3 className="text-xl font-bold text-on-surface">Patient Information</h3>
        <UserPlus className="h-5 w-5 text-primary" />
      </div>
      
      <div className="space-y-6">
        {/* Name */}
        <div ref={nameContainerRef} className="relative">
          <Label htmlFor="name" className="block text-label-md font-bold text-on-surface-variant mb-2">Patient Full Name</Label>
          <div className="relative">
            <Input 
              className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all placeholder:text-outline/50 bg-white" 
              id="name" 
              placeholder="Enter patient's name" 
              value={payload.patientDetails.name || ''} 
              onChange={handleNameChange} 
            />
            {nameSearching && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              </span>
            )}
          </div>

          {showNameDropdown && (
            <div className="absolute z-20 mt-2 w-full bg-white rounded-lg border border-outline-variant shadow-lg max-h-64 overflow-auto">
              {nameSuggestions.length === 0 ? (
                <p className="px-4 py-3 text-xs font-medium text-on-surface-variant">
                  No existing patient found — this name will create a new patient.
                </p>
              ) : (
                nameSuggestions.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePickPatient(p)}
                    className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left border-b border-outline-variant/30 last:border-0 hover:bg-primary/5 transition-colors"
                  >
                    <span className="text-sm font-semibold text-on-surface">{p.name}</span>
                    <span className="text-xs text-on-surface-variant shrink-0">
                      {[p.age ? `${p.age} yrs` : '', p.gender ? p.gender : '', p.mobile_no ? `+91-${p.mobile_no}` : '']
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div> 

        {/* Age & Unit */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="age" className="block text-label-md font-bold text-on-surface-variant mb-2">Age</Label>
            <Input
              className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all bg-white"
              id="age"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="00"
              value={getNumericValue(payload.patientDetails.age)}
              onChange={handleNumericInput('age')}
            />
          </div>
          <div>
            <Label className="block text-label-md font-bold text-on-surface-variant mb-2">Unit</Label>
            <Select defaultValue="year">
              <SelectTrigger className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-white focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="year">Year</SelectItem>
                <SelectItem value="month">Month</SelectItem>
                <SelectItem value="week">Week</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Weight */}
        <div>
          <Label htmlFor="weight" className="block text-label-md font-bold text-on-surface-variant mb-2">Weight (kg)</Label>
          <Input
            className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all bg-white"
            id="weight"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="0.00"
            value={getNumericValue(payload.patientDetails.weight)}
            onChange={handleNumericInput('weight')}
          />
        </div>

        {/* Gender */}
        <div>
          <Label className="block text-label-md font-bold text-on-surface-variant mb-3">Gender Selection</Label>
          <RadioGroup
            className="flex gap-6 mt-2"
            value={payload.patientDetails.gender}
            onValueChange={(v) => updatePatient({ gender: v as PatientDetails['gender'] })}
          >
            <div className="flex items-center space-x-2 cursor-pointer group">
              <RadioGroupItem value="male" id="male" className="w-5 h-5 text-primary border-outline-variant focus:ring-0 group-hover:border-primary transition-colors" />
              <Label htmlFor="male" className="text-body-md text-on-surface cursor-pointer font-medium group-hover:text-primary transition-colors">Male</Label>
            </div>
            <div className="flex items-center space-x-2 cursor-pointer group">
              <RadioGroupItem value="female" id="female" className="w-5 h-5 text-primary border-outline-variant focus:ring-0 group-hover:border-primary transition-colors" />
              <Label htmlFor="female" className="text-body-md text-on-surface cursor-pointer font-medium group-hover:text-primary transition-colors">Female</Label>
            </div>
            <div className="flex items-center space-x-2 cursor-pointer group">
              <RadioGroupItem value="other" id="other" className="w-5 h-5 text-primary border-outline-variant focus:ring-0 group-hover:border-primary transition-colors" />
              <Label htmlFor="other" className="text-body-md text-on-surface cursor-pointer font-medium group-hover:text-primary transition-colors">Other</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Mobile No */}
        <div>
          <Label htmlFor="mobile" className="block text-label-md font-bold text-on-surface-variant mb-2">Mobile Number</Label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-bold">+91</span>
            <Input
              className="w-full h-12 pl-12 pr-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all bg-white"
              id="mobile"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Enter mobile no"
              value={getNumericValue(payload.patientDetails.MobileNo)}
              onChange={handleNumericInput('MobileNo')}
            />
            {searching && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              </span>
            )}
          </div>

          {existingPatient && !searching && (
            <div className="mt-3 space-y-2">
              <p className="text-xs font-semibold text-on-surface-variant">
                A patient with this mobile number already exists. Choose how to proceed:
              </p>
              <button
                type="button"
                onClick={() => handleChoice('existing')}
                className={`w-full flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all ${
                  choice === 'existing'
                    ? 'bg-green-50 border-green-300 text-green-700'
                    : 'bg-white border-outline-variant text-on-surface-variant hover:border-green-300'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${choice === 'existing' ? 'bg-green-500' : 'bg-outline'}`} />
                Use existing patient: <span className="font-bold">{existingPatient.name}</span>
                {existingPatient.age ? ` (${existingPatient.age} yrs)` : ''}
                {existingPatient.gender ? `, ${existingPatient.gender}` : ''}
              </button>
              <button
                type="button"
                onClick={() => handleChoice('new')}
                className={`w-full flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all ${
                  choice === 'new'
                    ? 'bg-blue-50 border-blue-300 text-blue-700'
                    : 'bg-white border-outline-variant text-on-surface-variant hover:border-blue-300'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${choice === 'new' ? 'bg-blue-500' : 'bg-outline'}`} />
                Create a new patient with this mobile number
              </button>
            </div>
          )}

          {!existingPatient && !searching && choice === 'new' && String(payload.patientDetails.MobileNo || '').length === 10 && (
            <div className="mt-2 flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg px-3 py-2 text-xs font-semibold animate-in fade-in slide-in-from-top-2 duration-200">
              <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
              New patient — will be created on save
            </div>
          )}
        </div>


        {onNext && (
          <div className="pt-4 border-t border-outline-variant/30">
            <button
              onClick={onNext}
              className="w-full h-14 bg-primary-container text-white font-bold rounded-xl hover:bg-primary transition-all active:scale-95 shadow-md flex items-center justify-center gap-2"
              type="button"
            >
              Continue to Complain
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
