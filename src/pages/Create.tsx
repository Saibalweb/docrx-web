
import { CreateBreadcrumb } from '@/components/prescription/CreateBreadcrumb';
import { PrescriptionPreview } from '@/components/prescription/PrescriptionPreview';
import { BasicForm } from '@/components/forms/BasicForm';
import { ChiefComplaintForm } from '@/components/forms/ChiefComplaintForm';
import { MedicalHistoryForm } from '@/components/forms/MedicalHistoryForm';
import { InvestigationForm } from '@/components/forms/InvestigationForm';
import { MedicineForm } from '@/components/forms/MedicineForm';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { CreateSection } from '@/types/prescription';
import { usePrescription } from '@/hooks/usePrescription';
import { Helmet } from 'react-helmet-async';
import { RefreshCw, Check, MapPin, ChevronDown, Loader2, AlertTriangle, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { getAddressesByDoctorId } from '@/services/profileService';
import type { DBAddressItem } from '@/types/profile';
import { savePrescriptionTransaction } from '@/services/prescriptionService';
import { formatRxNumber } from '@/lib/utils';
import { setAddresses, setSelectedAddressId } from '@/store/authSlice';
import { updatePrescribe } from '@/store/prescriptionSlice';
import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function CreatePage() {
  const [section, setSection] = useState<CreateSection>('basic');
  const { payload, reset } = usePrescription();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const userInfo = useAppSelector((state) => state.auth.userInfo);
  const addresses = useAppSelector((state) => state.auth.addresses);
  const selectedAddressId = useAppSelector((state) => state.auth.selectedAddressId);
  const [saving, setSaving] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const selectedAddress = useMemo<DBAddressItem | null>(() => {
    if (!addresses || addresses.length === 0) return null;
    const fromStore = selectedAddressId ? addresses.find((a) => a.id === selectedAddressId) : undefined;
    return fromStore ?? addresses[0];
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    const fetchAddressesIfNeeded = async () => {
      if (userInfo?.id && (addresses === null || addresses === undefined)) {
        setLoadingAddresses(true);
        try {
          const fetched = await getAddressesByDoctorId(userInfo.id);
          dispatch(setAddresses(fetched));
        } catch (err) {
          console.error("Failed to load addresses on Create page", err);
        } finally {
          setLoadingAddresses(false);
        }
      }
    };
    fetchAddressesIfNeeded();
  }, [userInfo?.id, addresses, dispatch]);

  useEffect(() => {
    if (selectedAddress && payload.doctorChamberAddressId !== selectedAddress.id) {
      dispatch(updatePrescribe({
        doctorChamberAddressId: selectedAddress.id,
        doctorChamberAddress: `${selectedAddress.dispensaryName}, ${selectedAddress.streetName}, ${selectedAddress.city}`,
      }));
    }
  }, [selectedAddress, payload.doctorChamberAddressId, dispatch]);

  const handleSelectAddress = (addr: DBAddressItem) => {
    dispatch(setSelectedAddressId(addr.id));
    dispatch(updatePrescribe({
      doctorChamberAddressId: addr.id,
      doctorChamberAddress: `${addr.dispensaryName}, ${addr.streetName}, ${addr.city}`,
    }));
  };

  const handleCreate = () => {
    if (!addresses) {
      toast({
        title: 'Chamber Address Loading',
        description: 'Your chamber addresses are still loading. Please wait a moment and try again.',
        variant: 'destructive',
      });
      return;
    }
    if (addresses.length === 0) {
      toast({
        title: 'Chamber Address Required',
        description: 'You cannot create a prescription without adding at least one chamber address in your Profile.',
        variant: 'destructive',
      });
      return;
    }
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
    if (!userInfo?.id) {
      toast({
        title: 'Profile Not Loaded',
        description: 'Your doctor profile could not be loaded. Please refresh or complete your profile.',
        variant: 'destructive',
      });
      return;
    }
    if (!selectedAddress) {
      toast({
        title: 'No Chamber Selected',
        description: 'Please select or add a chamber address in your profile first.',
        variant: 'destructive',
      });
      return;
    }

    // Open confirmation notification modal before saving
    setShowConfirmModal(true);
  };

  const confirmSaveAndNavigate = async () => {
    setShowConfirmModal(false);
    setSaving(true);
    try {
      const doctorId = Number(userInfo!.id);
      const { id: prescriptionId, publicId } = await savePrescriptionTransaction(doctorId, payload);

      toast({
        title: 'Prescription Saved',
        description: `Prescription ${formatRxNumber(prescriptionId)} for ${payload.patientDetails.name} has been saved successfully.`,
      });

      const currentPayload = { ...payload };
      const currentAddress = selectedAddress;

      reset();
      setSection('basic');

      // Right after saving navigate to /preview section to show prescription
      navigate(`/preview/${publicId}`, {
        state: {
          payload: currentPayload,
          selectedAddress: currentAddress,
          id: String(prescriptionId)
        }
      });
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

  const hasNoAddress = Boolean(addresses && addresses.length === 0);
  const isProfileCompleted = userInfo?.is_completed ?? false;
  const showProfileWarning = !isProfileCompleted;

  return (
    <>
      <Helmet>
        <title>DocRx — Create Prescription</title>
        <meta name="description" content="Create medical prescriptions with DocRx" />
        <link rel="canonical" href="/create" />
      </Helmet>

      <div className="space-y-6 max-w-7xl mx-auto p-1 py-14">
        {showProfileWarning && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-in fade-in duration-300">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-xl text-amber-800 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-900">Profile Incomplete</h4>
                <p className="text-xs text-amber-700 mt-0.5">
                  Some details (such as qualifications or registration number) are missing.
                </p>
              </div>
            </div>
            <Button
              type="button"
              onClick={() => navigate('/profile')}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 h-9 rounded-xl shrink-0 flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              Complete Profile
            </Button>
          </div>
        )}

        {!showProfileWarning && hasNoAddress && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-in fade-in duration-300">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-xl text-amber-800 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-900">Chamber Address Missing</h4>
                <p className="text-xs text-amber-700 mt-0.5">
                  You must add at least one clinic or chamber address to your profile before you can create prescriptions.
                </p>
              </div>
            </div>
            <Button
              type="button"
              onClick={() => navigate('/profile')}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 h-9 rounded-xl shrink-0 flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Address in Profile
            </Button>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant/30 pb-6 mb-4">
          <div>
            <h2 className="text-3xl font-extrabold text-on-surface tracking-tight animate-in fade-in slide-in-from-top-4 duration-300">New Prescription</h2>
            <p className="text-sm font-medium text-on-surface-variant mt-1">Create and manage digital prescriptions for patients.</p>

            {selectedAddress && (
              <div className="mt-3 flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="text-xs font-semibold text-on-surface-variant">
                  {selectedAddress.dispensaryName}, {selectedAddress.streetName}, {selectedAddress.city}
                </span>
                {addresses && addresses.length > 0 && (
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
            {hasNoAddress && (
              <p className="mt-2 text-xs text-amber-600 font-semibold flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                No chamber address found. Please add one in your Profile before creating prescriptions.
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
              disabled={saving || loadingAddresses || hasNoAddress}
              title={hasNoAddress ? "Please add a chamber address in Profile first" : ""}
              className="px-6 h-12 bg-primary hover:bg-primary-container text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
            disabled={saving || loadingAddresses || hasNoAddress}
            className="flex-1 h-12 bg-primary hover:bg-primary-container text-white font-bold rounded-xl shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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

        {/* Save Notification Confirmation Modal */}
        <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
          <DialogContent className="max-w-md bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-lg">
            <DialogHeader className="pb-2 border-b border-outline-variant/30">
              <DialogTitle className="text-lg font-bold text-primary flex items-center gap-2">
                <Check className="h-5 w-5 text-primary" />
                Confirm Prescription Creation
              </DialogTitle>
            </DialogHeader>

            <div className="py-3 space-y-3">
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Are you sure you want to save this prescription for{' '}
                <span className="font-bold text-on-surface">{payload.patientDetails.name || 'Patient'}</span>?
              </p>
              <div className="bg-surface-container-low p-3 rounded-xl border border-outline-variant/30 text-xs space-y-1">
                <p><span className="font-semibold text-outline">Chamber:</span> {selectedAddress?.dispensaryName}</p>
                <p><span className="font-semibold text-outline">Medicines:</span> {payload.prescribePatient.medicinePrescribed?.length || 0} prescribed</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-outline-variant/30">
              <Button
                variant="outline"
                onClick={() => setShowConfirmModal(false)}
                className="h-10 px-4 rounded-xl border-outline-variant text-on-surface-variant font-semibold text-xs"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmSaveAndNavigate}
                disabled={saving}
                className="h-10 px-5 rounded-xl bg-primary hover:bg-primary-container text-white font-bold text-xs shadow-md"
              >
                {saving ? 'Saving...' : 'Save & View Preview'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
