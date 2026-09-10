import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePrescription } from '@/hooks/usePrescription';
import { PatientDetails, type MedicalHistory } from '@/types/prescription';
import { ArrowRight, UserPlus, Loader2, Search, X, Users, CalendarDays } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useAppSelector } from '@/store/hooks';
import { useDebounce } from '@/hooks/useDebounce';
import {
  findPatientByMobile,
  searchPatientsByName,
  fetchLatestMedicalHistory,
  type DBPatient,
  type DBPatientSearchResult,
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

  const [nameSuggestions, setNameSuggestions] = useState<DBPatientSearchResult[]>([]);
  const [showNameDropdown, setShowNameDropdown] = useState(false);
  const [nameSearching, setNameSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const nameContainerRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const nameListRef = useRef<HTMLDivElement>(null);
  const namePickedRef = useRef<DBPatient | null>(null);
  const programmaticMobileRef = useRef<string | null>(null);
  const debouncedName = useDebounce(payload.patientDetails.name, 400);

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
          setActiveIndex(0);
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

  function scrollActiveIntoView(index: number) {
    requestAnimationFrame(() => {
      nameListRef.current
        ?.querySelector(`[data-suggestion-index="${index}"]`)
        ?.scrollIntoView({ block: 'nearest' });
    });
  }

  function handleClearName() {
    namePickedRef.current = null;
    setShowNameDropdown(false);
    setNameSuggestions([]);
    updatePatient({ name: '', id: undefined });
    nameInputRef.current?.focus();
  }

  function handleRegisterNew() {
    namePickedRef.current = null;
    lastAppliedKey.current = null;
    setShowNameDropdown(false);
    setNameSuggestions([]);
    if (payload.patientDetails.id) {
      updatePatient({ id: undefined });
    }
    nameInputRef.current?.focus();
  }

  function handleNameKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    // Cmd/Ctrl + N → register the typed name as a new patient
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      handleRegisterNew();
      return;
    }
    if (!showNameDropdown) return;
    const total = nameSuggestions.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = total === 0 ? 0 : (activeIndex + 1) % total;
      setActiveIndex(next);
      scrollActiveIntoView(next);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = total === 0 ? 0 : (activeIndex - 1 + total) % total;
      setActiveIndex(next);
      scrollActiveIntoView(next);
    } else if (e.key === 'Enter') {
      if (total > 0 && nameSuggestions[activeIndex]) {
        e.preventDefault();
        handlePickPatient(nameSuggestions[activeIndex]);
      }
    } else if (e.key === 'Escape') {
      setShowNameDropdown(false);
    }
  }

  function handleNameFocus() {
    const trimmed = (payload.patientDetails.name || '').trim();
    const picked = namePickedRef.current;
    if (trimmed.length >= 2 && (!picked || trimmed !== picked.name) && nameSuggestions.length > 0) {
      setShowNameDropdown(true);
    }
  }

  function renderHighlightedName(name: string) {
    const q = (payload.patientDetails.name || '').trim();
    const idx = q ? name.toLowerCase().indexOf(q.toLowerCase()) : -1;
    if (idx === -1) return name;
    return (
      <>
        {name.slice(0, idx)}
        <span className="text-primary underline decoration-primary/50 decoration-2 underline-offset-2">
          {name.slice(idx, idx + q.length)}
        </span>
        {name.slice(idx + q.length)}
      </>
    );
  }

  function formatLastVisited(dateStr: string) {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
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
        <div ref={nameContainerRef} className="relative">
          <div className="flex items-center justify-between mb-2">
            <Label htmlFor="name" className="block text-label-md font-bold text-on-surface-variant">Patient Name</Label>
            <span className="flex items-center gap-1 text-[10px] font-semibold text-outline select-none">
              <Search className="h-3 w-3" />
              Quick Search Enabled
            </span>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-outline pointer-events-none" />
            <Input
              ref={nameInputRef}
              className={`w-full h-12 pl-11 pr-10 rounded-lg border bg-white outline-none transition-all placeholder:text-outline/50 ${
                showNameDropdown
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20'
              }`}
              id="name"
              placeholder="Enter patient's name"
              autoComplete="off"
              value={payload.patientDetails.name || ''}
              onChange={handleNameChange}
              onKeyDown={handleNameKeyDown}
              onFocus={handleNameFocus}
            />
            {nameSearching ? (
              <span className="absolute right-4 top-1/2 -translate-y-1/2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              </span>
            ) : payload.patientDetails.name ? (
              <button
                type="button"
                onClick={handleClearName}
                aria-label="Clear patient name"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          {showNameDropdown && (
            <div className="absolute z-20 mt-2 w-full bg-white rounded-xl border border-outline-variant shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-outline-variant/30 bg-surface-container-low/60">
                <span className="flex items-center gap-1.5 text-[11px] font-bold text-on-surface-variant uppercase tracking-wide">
                  <Users className="h-3.5 w-3.5 text-primary" />
                  Matching Patients
                </span>
                {nameSuggestions.length > 0 && (
                  <span className="text-[10px] font-bold bg-primary text-white px-2 py-0.5 rounded-full">
                    {nameSuggestions.length} {nameSuggestions.length === 1 ? 'result' : 'results'}
                  </span>
                )}
              </div>

              {/* Results */}
              <div ref={nameListRef} className="max-h-72 overflow-auto">
                {nameSuggestions.length === 0 ? (
                  <p className="px-4 py-3 text-xs font-medium text-on-surface-variant">
                    No existing patient found — this name will create a new patient.
                  </p>
                ) : (
                  nameSuggestions.map((p, idx) => {
                    const active = idx === activeIndex;
                    const lastVisited = p.last_visited ? formatLastVisited(p.last_visited) : null;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        data-suggestion-index={idx}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handlePickPatient(p)}
                        className={`w-full text-left px-4 py-3 border-b border-outline-variant/20 last:border-0 border-l-[3px] transition-colors ${
                          active ? 'bg-primary/5 border-l-primary' : 'border-l-transparent hover:bg-primary/5'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-bold text-on-surface truncate">
                              {renderHighlightedName(p.name)}
                            </span>
                            <span className="text-[10px] font-semibold text-on-surface-variant bg-surface-container-high px-1.5 py-0.5 rounded shrink-0">
                              ID: #PX-{String(p.id).padStart(5, '0')}
                            </span>
                          </div>
                          {active && (
                            <span className="text-[10px] font-bold text-primary border border-primary/30 bg-white px-1.5 py-0.5 rounded shrink-0">
                              Select ↵
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-on-surface-variant mt-1">
                          {[
                            p.age ? `${p.age} yrs` : '',
                            p.gender ? p.gender.charAt(0).toUpperCase() + p.gender.slice(1) : '',
                            p.mobile_no ? `+91 ${p.mobile_no}` : '',
                          ]
                            .filter(Boolean)
                            .join('  •  ')}
                        </p>
                        {lastVisited && (
                          <p className="flex items-center gap-1 text-[11px] text-outline mt-1">
                            <CalendarDays className="h-3 w-3" />
                            Last visited: {lastVisited}
                          </p>
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Footer — register as new patient */}
              <button
                type="button"
                onClick={handleRegisterNew}
                className="w-full flex items-center justify-between gap-2 px-4 py-2.5 bg-surface-container-low/60 border-t border-outline-variant/30 hover:bg-primary/5 transition-colors"
              >
                <span className="flex items-center gap-2 text-xs font-semibold text-primary min-w-0">
                  <UserPlus className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    Register as new patient <span className="font-bold">"{payload.patientDetails.name?.trim()}"</span>
                  </span>
                </span>
                <kbd className="text-[10px] font-semibold text-on-surface-variant border border-outline-variant rounded px-1.5 py-0.5 bg-white shrink-0">
                  Cmd + N
                </kbd>
              </button>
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
