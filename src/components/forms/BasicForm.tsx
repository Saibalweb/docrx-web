import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePrescription } from '@/hooks/usePrescription';
import { PatientDetails } from '@/types/prescription';
import { ArrowRight, UserPlus, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAppSelector } from '@/store/hooks';
import { findPatientByMobile } from '@/services/prescriptionService';

interface BasicFormProps {
  onNext?: () => void;
}

export function BasicForm({ onNext }: BasicFormProps) {
  const { payload, updatePatient, updateMedicalHistory } = usePrescription();
  const doctorInfo = useAppSelector((state) => state.auth.userInfo);
  const [searching, setSearching] = useState(false);
  const [foundPatient, setFoundPatient] = useState<string | null>(null);

  useEffect(() => {
    const mobileStr = String(payload.patientDetails.MobileNo || '');
    if (mobileStr.length === 10 && doctorInfo?.id) {
      const searchPatient = async () => {
        setSearching(true);
        try {
          const res = await findPatientByMobile(doctorInfo.id, mobileStr);
          if (res) {
            updatePatient({
              id: res.patient.id,
              name: res.patient.name,
              age: res.patient.age,
              weight: res.patient.weight || undefined,
              gender: res.patient.gender,
            });
            if (res.medicalHistory) {
              updateMedicalHistory(res.medicalHistory);
            }
            setFoundPatient(res.patient.name);
          } else {
            if (payload.patientDetails.id) {
              updatePatient({ id: undefined });
            }
            setFoundPatient(null);
          }
        } catch (e) {
          console.error(e);
        } finally {
          setSearching(false);
        }
      };
      searchPatient();
    } else {
      if (payload.patientDetails.id && mobileStr.length < 10) {
        updatePatient({ id: undefined });
      }
      setFoundPatient(null);
    }
  }, [payload.patientDetails.MobileNo, doctorInfo?.id]);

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
        <div>
          <Label htmlFor="name" className="block text-label-md font-bold text-on-surface-variant mb-2">Patient Full Name</Label>
          <Input 
            className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 outline-none transition-all placeholder:text-outline/50 bg-white" 
            id="name" 
            placeholder="Enter patient's name" 
            value={payload.patientDetails.name || ''} 
            onChange={(e) => updatePatient({ name: e.target.value })} 
          />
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
          {foundPatient && (
            <div className="mt-2 flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 rounded-lg px-3 py-2 text-xs font-semibold animate-in fade-in slide-in-from-top-2 duration-200">
              <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
              Existing patient loaded: <span className="font-bold">{foundPatient}</span>
            </div>
          )}
          {!foundPatient && !searching && String(payload.patientDetails.MobileNo || '').length === 10 && (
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
