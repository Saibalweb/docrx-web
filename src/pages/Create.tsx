
import { CreateBreadcrumb } from '@/components/prescription/CreateBreadcrumb';
import { PrescriptionPreview } from '@/components/prescription/PrescriptionPreview';
import { BasicForm } from '@/components/forms/BasicForm';
import { ChiefComplaintForm } from '@/components/forms/ChiefComplaintForm';
import { MedicalHistoryForm } from '@/components/forms/MedicalHistoryForm';
import { InvestigationForm } from '@/components/forms/InvestigationForm';
import { MedicineForm } from '@/components/forms/MedicineForm';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { CreateSection } from '@/types/prescription';
import { usePrescription } from '@/hooks/usePrescription';
import { Helmet } from 'react-helmet-async';
import { RefreshCw, Check, MapPin, ChevronDown, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAppSelector } from '@/store/hooks';
import { getAddressesByDoctorId, type DBAddressItem } from '@/services/profileService';
import { savePrescriptionTransaction } from '@/services/prescriptionService';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function CreatePage() {
  const [section, setSection] = useState<CreateSection>('basic');
  const { payload, reset, updatePrescribe } = usePrescription();
  const { toast } = useToast();
  const doctorInfo = useAppSelector((state) => state.auth.userInfo);

  const [addresses, setAddresses] = useState<DBAddressItem[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<DBAddressItem | null>(null);
  const [saving, setSaving] = useState(false);

  // Load doctor's addresses and auto-select the first one
  useEffect(() => {
    if (doctorInfo?.id) {
      getAddressesByDoctorId(doctorInfo.id).then((addrs) => {
        setAddresses(addrs);
        if (addrs.length > 0) {
          const first = addrs[0];
          setSelectedAddress(first);
          updatePrescribe({
            doctorChamberAddressId: first.id,
            doctorChamberAddress: `${first.dispensaryName}, ${first.streetName}, ${first.city}`,
          });
        }
      });
    }
  }, [doctorInfo?.id]);

  const handleSelectAddress = (addr: DBAddressItem) => {
    setSelectedAddress(addr);
    updatePrescribe({
      doctorChamberAddressId: addr.id,
      doctorChamberAddress: `${addr.dispensaryName}, ${addr.streetName}, ${addr.city}`,
    });
  };

  const handleCreate = async () => {
    if (!payload.patientDetails.name?.trim()) {
      toast({
        title: 'Missing Patient Name',
        description: 'Please enter patient name before creating the prescription.',
        variant: 'destructive',
      });
      return;
    }
    if (!payload.patientDetails.age) {
      toast({
        title: 'Missing Patient Age',
        description: 'Please enter the patient age.',
        variant: 'destructive',
      });
      return;
    }
    if (!payload.patientDetails.gender) {
      toast({
        title: 'Missing Gender',
        description: 'Please select patient gender.',
        variant: 'destructive',
      });
      return;
    }
    if (!doctorInfo?.id) {
      toast({
        title: 'Not Authenticated',
        description: 'Please log in again.',
        variant: 'destructive',
      });
      return;
    }
    if (!selectedAddress) {
      toast({
        title: 'No Chamber Selected',
        description: 'Please add a chamber address in your profile first.',
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    try {
      const prescriptionId = await savePrescriptionTransaction(doctorInfo.id, payload);
      toast({
        title: 'Prescription Saved',
        description: `Prescription #${prescriptionId} for ${payload.patientDetails.name} has been saved successfully.`,
      });
      reset();
      setSection('basic');
    } catch (err: any) {
      console.error('Failed to save prescription:', err);
      toast({
        title: 'Save Failed',
        description: err?.message || 'An error occurred while saving the prescription.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>DocRx — Create Prescription</title>
        <meta name="description" content="Create medical prescriptions with DocRx" />
        <link rel="canonical" href="/create" />
      </Helmet>

      <div className="space-y-6 max-w-7xl mx-auto p-1 py-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant/30 pb-6 mb-4">
          <div>
            <h2 className="text-3xl font-extrabold text-on-surface tracking-tight animate-in fade-in slide-in-from-top-4 duration-300">New Prescription</h2>
            <p className="text-sm font-medium text-on-surface-variant mt-1">Create and manage digital prescriptions for patients.</p>

            {/* Chamber Address Selector */}
            {selectedAddress && (
              <div className="mt-3 flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="text-xs font-semibold text-on-surface-variant">
                  {selectedAddress.dispensaryName}, {selectedAddress.streetName}, {selectedAddress.city}
                </span>
                {addresses.length > 1 && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="flex items-center gap-1 text-xs text-primary font-bold hover:underline ml-1"
                        id="change-chamber-btn"
                      >
                        Change <ChevronDown className="h-3 w-3" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-[240px]">
                      {addresses.map((addr) => (
                        <DropdownMenuItem
                          key={addr.id}
                          onClick={() => handleSelectAddress(addr)}
                          className={`flex flex-col items-start gap-0.5 cursor-pointer ${selectedAddress.id === addr.id ? 'bg-primary/5 text-primary font-bold' : ''}`}
                        >
                          <span className="font-semibold">{addr.dispensaryName}</span>
                          <span className="text-xs text-on-surface-variant">{addr.streetName}, {addr.city}, {addr.state}</span>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            )}
            {addresses.length === 0 && doctorInfo?.id && (
              <p className="mt-2 text-xs text-amber-600 font-semibold">
                ⚠ No chamber address found. Please add one in your Profile.
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={reset}
              disabled={saving}
              className="px-5 h-12 border-outline-variant hover:bg-surface-container-low text-on-surface-variant font-bold rounded-xl transition-all flex items-center gap-2 bg-white"
            >
              <RefreshCw className="h-4 w-4" />
              Reset Form
            </Button>
            <Button
              type="button"
              onClick={handleCreate}
              disabled={saving}
              className="px-6 h-12 bg-primary hover:bg-primary-container text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="h-5 w-5" />
                  Create Prescription
                </>
              )}
            </Button>
          </div>
        </div>
        <CreateBreadcrumb current={section} onChange={setSection} />

        <ResizablePanelGroup direction="horizontal" className="gap-4">
          <ResizablePanel defaultSize={45} minSize={25}>
            <div className="space-y-6">
              {section === 'basic' && <BasicForm onNext={() => setSection('chief')} />}
              {section === 'chief' && <ChiefComplaintForm onNext={() => setSection('history')} />}
              {section === 'history' && <MedicalHistoryForm onNext={() => setSection('investigation')} />}
              {section === 'investigation' && <InvestigationForm onNext={() => setSection('medicine')} />}
              {section === 'medicine' && <MedicineForm />}
            </div>
          </ResizablePanel>

          <ResizableHandle className="hidden lg:flex" withHandle />

          {/* Desktop Preview Panel */}
          <ResizablePanel defaultSize={55} minSize={25} className="hidden lg:block">
            <PrescriptionPreview data={payload} selectedAddress={selectedAddress} />
          </ResizablePanel>
        </ResizablePanelGroup>

        <div className="mb-14 flex items-center justify-between gap-3 lg:hidden pt-4 border-t border-outline-variant/30">
          <Button
            type="button"
            onClick={handleCreate}
            disabled={saving}
            className="flex-1 h-12 bg-primary hover:bg-primary-container text-white font-bold rounded-xl shadow-md transition-all"
          >
            {saving ? 'Saving...' : 'Create Prescription'}
          </Button>
          <Dialog className="mb-18">
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="secondary"
                className="flex-1 h-12 bg-surface-container-high hover:bg-surface-container-highest text-primary font-bold rounded-xl transition-all"
              >
                Preview Prescription
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl bg-white border border-outline-variant rounded-xl p-6">
              <DialogHeader className="border-b border-outline-variant/30 pb-3 mb-4">
                <DialogTitle className="text-lg font-bold text-primary">Prescription Live Preview</DialogTitle>
              </DialogHeader>
              <div className="max-h-[75vh] overflow-y-auto pr-1">
                <PrescriptionPreview data={payload} selectedAddress={selectedAddress} />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </>
  );
}
