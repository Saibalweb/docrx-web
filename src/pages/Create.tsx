
import { CreateBreadcrumb } from '@/components/prescription/CreateBreadcrumb';
import { PrescriptionPreview } from '@/components/prescription/PrescriptionPreview';
import { BasicForm } from '@/components/forms/BasicForm';
import { ChiefComplaintForm } from '@/components/forms/ChiefComplaintForm';
import { MedicalHistoryForm } from '@/components/forms/MedicalHistoryForm';
import { InvestigationForm } from '@/components/forms/InvestigationForm';
import { MedicineForm } from '@/components/forms/MedicineForm';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { CreateSection } from '@/types/prescription';
import { usePrescription } from '@/hooks/usePrescription';
import { Helmet } from 'react-helmet-async';
import { RefreshCw, Check } from 'lucide-react';

import { useToast } from '@/hooks/use-toast';

export default function CreatePage() {
  const [section, setSection] = useState<CreateSection>('basic');
  const { payload, reset } = usePrescription();
  const { toast } = useToast();

  const handleCreate = () => {
    if (!payload.patientDetails.name?.trim()) {
      toast({
        title: 'Missing Patient Name',
        description: 'Please enter patient name before creating the prescription.',
        variant: 'destructive',
      });
      return;
    }

    const savedListRaw = localStorage.getItem('docrx_prescriptions');
    const savedList = savedListRaw ? JSON.parse(savedListRaw) : [];

    let nextNum = 88221;
    if (savedList.length > 0) {
      const nums = savedList
        .map((p: any) => {
          const match = p.id?.match(/\d+/);
          return match ? parseInt(match[0], 10) : null;
        })
        .filter((n: any) => n !== null) as number[];
      if (nums.length > 0) {
        nextNum = Math.max(...nums) + 1;
      }
    }

    const newPx = {
      id: `PX-${nextNum}`,
      createdAt: new Date().toISOString(),
      payload: JSON.parse(JSON.stringify(payload)),
    };

    localStorage.setItem('docrx_prescriptions', JSON.stringify([newPx, ...savedList]));

    toast({
      title: 'Prescription Created',
      description: `Prescription #${newPx.id} for ${payload.patientDetails.name} has been created.`,
    });

    reset();
    setSection('basic');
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
          </div>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={reset}
              className="px-5 h-12 border-outline-variant hover:bg-surface-container-low text-on-surface-variant font-bold rounded-xl transition-all flex items-center gap-2 bg-white"
            >
              <RefreshCw className="h-4 w-4" />
              Reset Form
            </Button>
            <Button
              type="button"
              onClick={handleCreate}
              className="px-6 h-12 bg-primary hover:bg-primary-container text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Check className="h-5 w-5" />
              Create Prescription
            </Button>
          </div>
        </div>

        {/* Stepper Breadcrumb */}
        <CreateBreadcrumb current={section} onChange={setSection} />

        <ResizablePanelGroup direction="horizontal" className="gap-4">
          {/* Form step Panel */}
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
            <PrescriptionPreview data={payload} />
          </ResizablePanel>
        </ResizablePanelGroup>

        {/* Mobile/Tablet actions for layout responsive view */}
        <div className="mb-14 flex items-center justify-between gap-3 lg:hidden pt-4 border-t border-outline-variant/30">
          <Button
            type="button"
            onClick={handleCreate}
            className="flex-1 h-12 bg-primary hover:bg-primary-container text-white font-bold rounded-xl shadow-md transition-all"
          >
            Create Prescription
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
                <PrescriptionPreview data={payload} />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </>
  );
}
