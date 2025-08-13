import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePrescription } from '@/store/prescriptionStore';

export function BasicForm() {
  const { payload, updatePatient } = usePrescription();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" placeholder="Enter your name" value={payload.patientDetails.name || ''} onChange={(e) => updatePatient({ name: e.target.value })} />
        </div>
        <div className="grid grid-cols-3 gap-2 items-end">
          <div className="col-span-2">
            <Label htmlFor="age">Age</Label>
            <Input id="age" type="number" placeholder="Enter your age" value={payload.patientDetails.age ?? ''} onChange={(e) => updatePatient({ age: Number(e.target.value) })} />
          </div>
          <div>
            <Label>Unit</Label>
            <Select defaultValue="year">
              <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="year">Year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label htmlFor="weight">Weight</Label>
          <Input id="weight" type="number" placeholder="Enter your weight" value={payload.patientDetails.weight ?? ''} onChange={(e) => updatePatient({ weight: Number(e.target.value) })} />
        </div>
        <div>
          <Label>Gender</Label>
          <RadioGroup
            className="flex gap-6 mt-2"
            value={payload.patientDetails.gender}
            onValueChange={(v) => updatePatient({ gender: v as any })}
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
        <div className="md:col-span-2">
          <Label htmlFor="mobile">Mobile No</Label>
          <Input id="mobile" type="tel" placeholder="Enter your mobile no" value={payload.patientDetails.MobileNo ?? ''} onChange={(e) => updatePatient({ MobileNo: Number(e.target.value) })} />
        </div>
      </div>
    </div>
  );
}
