import AppLayout from '@/components/layout/AppLayout';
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
import { usePrescription } from '@/store/prescriptionStore';
import { Helmet } from 'react-helmet-async';

export default function CreatePage() {
  const [section, setSection] = useState<CreateSection>('basic');
  const { payload } = usePrescription();

  return (
    <AppLayout>
      <Helmet>
        <title>DocRx — Create Prescription</title>
        <meta name="description" content="Create medical prescriptions with DocRx" />
        <link rel="canonical" href="/create" />
      </Helmet>

      <div className="space-y-4">
        <CreateBreadcrumb current={section} onChange={setSection} />



        <ResizablePanelGroup direction="horizontal" className="gap-4">
          <ResizablePanel defaultSize={30} minSize={40}>
            <div className="space-y-6">
              {section === 'basic' && <BasicForm />}
              {section === 'chief' && <ChiefComplaintForm />}
              {section === 'history' && <MedicalHistoryForm />}
              {section === 'investigation' && <InvestigationForm />}
              {section === 'medicine' && <MedicineForm />}
            </div>
          </ResizablePanel>
          <ResizableHandle className="hidden lg:flex" />
          <ResizablePanel defaultSize={70} minSize={30} className="hidden lg:block">
            <div className="flex justify-end mb-3">
              <Button type="button" size='lg' className='text-2xl btn-blue-gradient'>Create</Button>
            </div>
            <PrescriptionPreview data={payload} />
          </ResizablePanel>
        </ResizablePanelGroup>
                {/* Mobile/Tablet actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Button type="button" size='lg' className='btn-blue-gradient text-xl'>Create</Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button type="button" variant="secondary" size='lg' className='text-xl'>Preview </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Prescription Preview</DialogTitle>
              </DialogHeader>
              <div className="max-h-[70vh] overflow-auto">
                <PrescriptionPreview data={payload} />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </AppLayout>
  );
}
