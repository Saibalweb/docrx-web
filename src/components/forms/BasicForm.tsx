import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePrescription } from '@/store/prescriptionStore';
import { PatientDetails } from '@/types/prescription';

export function BasicForm() {
  const { payload, updatePatient } = usePrescription();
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
    <div className="space-y-4  px-2 py-2">
      <div className="flex flex-col gap-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input className='mt-1' id="name" placeholder="Enter your name" value={payload.patientDetails.name || ''} onChange={(e) => updatePatient({ name: e.target.value })} />
        </div> 
        <div className="grid grid-cols-3 gap-2 items-end">
          <div className="col-span-2">
            <Label htmlFor="age">Age</Label>
            <Input
              className='mt-1'
              id="age"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Enter your age"
              value={getNumericValue(payload.patientDetails.age)}
              onChange={handleNumericInput('age')}
            />
          </div>
          <div>
            <Label>Unit</Label>
            <Select defaultValue="year" >
              <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="year">Year</SelectItem>
                <SelectItem value="month">Months</SelectItem>
                <SelectItem value="week">Weeks</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label htmlFor="weight">Weight</Label>
          <Input
            className='mt-1'
            id="weight"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="Enter your weight"
            value={getNumericValue(payload.patientDetails.weight)}
            onChange={handleNumericInput('weight')}
          />
        </div>
        <div>
          <Label>Gender</Label>
          <RadioGroup
            className="flex gap-6 mt-2"
            value={payload.patientDetails.gender}
            onValueChange={(v) => updatePatient({ gender: v as PatientDetails['gender'] })}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="male" id="male" />
              <Label htmlFor="male">Male</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="female" id="female" />
              <Label htmlFor="female">Female</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="other" id="other" />
              <Label htmlFor="other">Other</Label>
            </div>
          </RadioGroup>
        </div>
        <div >
          <Label htmlFor="mobile">Mobile No</Label>
          <Input
            className='mt-1'
            id="mobile"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="Enter your mobile no"
            value={getNumericValue(payload.patientDetails.MobileNo)}
            onChange={handleNumericInput('MobileNo')}
          />
        </div>
      </div>
    </div>
  );
}
