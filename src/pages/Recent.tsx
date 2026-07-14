import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { 
  Search, 
  Trash2, 
  Printer, 
  History, 
  ChevronRight,
  User,
  Calendar,
  Pill,
  Clock,
  Filter,
  CheckCircle,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { PrescriptionPreview } from '@/components/prescription/PrescriptionPreview';
import { MOCK_PRESCRIPTIONS, SavedPrescription } from '@/constants/mockPrescriptions';
import { useToast } from '@/hooks/use-toast';

export default function RecentPage() {
  const { toast } = useToast();
  const [prescriptions, setPrescriptions] = useState<SavedPrescription[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'prescribed'>('all');
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState<boolean>(false);

  // Load from localStorage or initialize with mock data
  useEffect(() => {
    const saved = localStorage.getItem('docrx_prescriptions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as SavedPrescription[];
        setPrescriptions(parsed);
        if (parsed.length > 0) {
          setSelectedId(parsed[0].id);
        }
      } catch (e) {
        console.error('Failed to parse saved prescriptions:', e);
        setPrescriptions(MOCK_PRESCRIPTIONS);
        setSelectedId(MOCK_PRESCRIPTIONS[0].id);
      }
    } else {
      // Seed mock data
      localStorage.setItem('docrx_prescriptions', JSON.stringify(MOCK_PRESCRIPTIONS));
      setPrescriptions(MOCK_PRESCRIPTIONS);
      if (MOCK_PRESCRIPTIONS.length > 0) {
        setSelectedId(MOCK_PRESCRIPTIONS[0].id);
      }
    }
  }, []);

  // Filter logic
  const filteredPrescriptions = prescriptions.filter((px) => {
    const matchesSearch = 
      px.payload.patientDetails.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      px.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      px.payload.prescribePatient.medicinePrescribed?.some(m => 
        m.name.toLowerCase().includes(searchQuery.toLowerCase())
      );

    const isPending = px.payload.prescribePatient.diagonosis?.includes('Pending Diagnosis') || 
                      !px.payload.prescribePatient.medicinePrescribed || 
                      px.payload.prescribePatient.medicinePrescribed.length === 0;

    if (activeFilter === 'pending') {
      return matchesSearch && isPending;
    }
    if (activeFilter === 'prescribed') {
      return matchesSearch && !isPending;
    }
    return matchesSearch;
  });

  const selectedPrescription = prescriptions.find(p => p.id === selectedId);

  const handleDelete = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = prescriptions.filter(p => p.id !== id);
    setPrescriptions(updated);
    localStorage.setItem('docrx_prescriptions', JSON.stringify(updated));
    
    toast({
      title: 'Prescription Deleted',
      description: `Prescription #${id} has been deleted.`,
      variant: 'destructive'
    });

    if (selectedId === id) {
      if (updated.length > 0) {
        setSelectedId(updated[0].id);
      } else {
        setSelectedId('');
      }
    }
    setIsMobileDetailOpen(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      <Helmet>
        <title>DocRx — Prescription History</title>
        <meta name="description" content="View and manage recent medical prescriptions." />
        <link rel="canonical" href="/recent" />
        <style>{`
          @media print {
            /* Hide entire page */
            body * {
              visibility: hidden !important;
            }
            /* Show only the prescription card */
            #print-prescription-area, #print-prescription-area * {
              visibility: visible !important;
            }
            #print-prescription-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
              box-shadow: none !important;
              border: none !important;
            }
            /* Hide headers/footers in card preview during print */
            #print-prescription-area header, 
            #print-prescription-area .preview-header-banner, 
            #print-prescription-area button {
              display: none !important;
            }
          }
        `}</style>
      </Helmet>

      <div className="max-w-7xl mx-auto p-1 py-14 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant/30 pb-6 mb-4">
          <div>
            <h2 className="text-3xl font-extrabold text-on-surface tracking-tight animate-in fade-in slide-in-from-top-4 duration-300">
              Prescription History
            </h2>
            <p className="text-sm font-medium text-on-surface-variant mt-1">
              Search and view details of previously issued prescriptions.
            </p>
          </div>
          <div className="text-xs text-on-surface-variant font-bold bg-white border border-outline-variant/50 px-4 py-2.5 rounded-xl shadow-sm self-start md:self-auto">
            Total Saved: {prescriptions.length}
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center bg-white p-4 rounded-xl border border-outline-variant/40 shadow-sm">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant/60" />
            <Input
              type="text"
              placeholder="Search by patient name, medication or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 w-full border-outline-variant focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 rounded-lg bg-surface-container-low/30"
            />
          </div>

          {/* Filter Options */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <Button
              variant={activeFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setActiveFilter('all')}
              className={`h-10 rounded-lg px-4 font-bold text-xs ${
                activeFilter === 'all' 
                  ? 'bg-primary text-white hover:bg-primary-container' 
                  : 'border-outline-variant/60 hover:bg-surface-container-low text-on-surface-variant bg-white'
              }`}
            >
              All Prescriptions
            </Button>
            <Button
              variant={activeFilter === 'prescribed' ? 'default' : 'outline'}
              onClick={() => setActiveFilter('prescribed')}
              className={`h-10 rounded-lg px-4 font-bold text-xs ${
                activeFilter === 'prescribed' 
                  ? 'bg-primary text-white hover:bg-primary-container' 
                  : 'border-outline-variant/60 hover:bg-surface-container-low text-on-surface-variant bg-white'
              }`}
            >
              Prescribed
            </Button>
            <Button
              variant={activeFilter === 'pending' ? 'default' : 'outline'}
              onClick={() => setActiveFilter('pending')}
              className={`h-10 rounded-lg px-4 font-bold text-xs ${
                activeFilter === 'pending' 
                  ? 'bg-primary text-white hover:bg-primary-container' 
                  : 'border-outline-variant/60 hover:bg-surface-container-low text-on-surface-variant bg-white'
              }`}
            >
              Pending Diagnosis
            </Button>
          </div>
        </div>

        {/* Content Split/Resizable Layout */}
        {filteredPrescriptions.length === 0 ? (
          <div className="bg-white rounded-xl border border-outline-variant/40 p-12 text-center shadow-sm">
            <History className="h-12 w-12 text-primary/30 mx-auto mb-4" />
            <h4 className="text-lg font-bold text-on-surface">No Prescriptions Found</h4>
            <p className="text-sm text-on-surface-variant mt-1 max-w-md mx-auto">
              We couldn't find any prescriptions matching your criteria. Try adjusting your search query or filter.
            </p>
          </div>
        ) : (
          <div className="relative">
            <ResizablePanelGroup direction="horizontal" className="min-h-[600px] border border-outline-variant/40 rounded-xl overflow-hidden shadow-sm bg-white">
              {/* Left Column: History list */}
              <ResizablePanel defaultSize={40} minSize={30}>
                <div className="h-full flex flex-col bg-surface-container-low/20">
                  {/* Summary line */}
                  <div className="px-5 py-3 border-b border-outline-variant/20 bg-white text-xs font-bold text-on-surface-variant flex justify-between items-center">
                    <span>Showing {filteredPrescriptions.length} of {prescriptions.length} prescriptions</span>
                  </div>
                  
                  {/* Scrollable list */}
                  <div className="flex-1 overflow-y-auto max-h-[650px] divide-y divide-outline-variant/20">
                    {filteredPrescriptions.map((px) => {
                      const isSelected = px.id === selectedId;
                      const hasMedicines = px.payload.prescribePatient.medicinePrescribed && 
                                           px.payload.prescribePatient.medicinePrescribed.length > 0;
                      
                      return (
                        <div
                          key={px.id}
                          onClick={() => {
                            setSelectedId(px.id);
                            // On mobile/tablet, also trigger the detail dialog
                            if (window.innerWidth < 1024) {
                              setIsMobileDetailOpen(true);
                            }
                          }}
                          className={`p-5 cursor-pointer transition-all duration-200 flex items-start justify-between gap-3 relative hover:bg-surface-container-low/40 ${
                            isSelected ? 'bg-surface-container/60 border-l-4 border-primary' : ''
                          }`}
                        >
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-primary tracking-wide bg-primary/5 px-2 py-0.5 rounded">
                                #{px.id}
                              </span>
                              <span className="text-[10px] font-bold text-on-surface-variant/60 flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(px.createdAt)}
                              </span>
                            </div>
                            
                            <h4 className="font-extrabold text-on-surface text-base truncate">
                              {px.payload.patientDetails.name || 'Unknown Patient'}
                            </h4>
                            
                            {/* Medicine Summary */}
                            <div className="flex items-center gap-1.5 text-xs text-on-surface-variant/80 font-medium">
                              <Pill className="h-3.5 w-3.5 text-secondary shrink-0" />
                              <span className="truncate">
                                {hasMedicines 
                                  ? px.payload.prescribePatient.medicinePrescribed?.[0]?.name 
                                  : 'Pending Diagnosis'}
                                {hasMedicines && (px.payload.prescribePatient.medicinePrescribed?.length || 0) > 1 && (
                                  <span className="text-primary font-bold ml-1">
                                    +{px.payload.prescribePatient.medicinePrescribed!.length - 1} more
                                  </span>
                                )}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <span className="text-[10px] font-bold text-on-surface-variant/60">
                              {formatTime(px.createdAt)}
                            </span>
                            <button
                              onClick={(e) => handleDelete(px.id, e)}
                              className="text-on-surface-variant/40 hover:text-destructive hover:bg-destructive/10 p-1.5 rounded-lg transition-all"
                              title="Delete prescription"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </ResizablePanel>

              <ResizableHandle className="hidden lg:flex" withHandle />

              {/* Right Column: Preview pane (desktop only) */}
              <ResizablePanel defaultSize={60} minSize={40} className="hidden lg:block">
                {selectedPrescription ? (
                  <div className="h-full flex flex-col max-h-[700px] overflow-y-auto bg-slate-50/50 p-6 space-y-4">
                    {/* Action buttons row */}
                    <div className="flex justify-between items-center bg-white p-3.5 rounded-xl border border-outline-variant/30 shadow-sm">
                      <span className="text-sm font-bold text-on-surface-variant flex items-center gap-1.5">
                        <FileText className="h-4 w-4 text-primary" />
                        Selected: <span className="text-primary">#{selectedPrescription.id}</span>
                      </span>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={handlePrint}
                          className="h-10 border-outline-variant hover:bg-surface-container-low text-on-surface-variant font-bold text-xs rounded-lg flex items-center gap-1.5 bg-white"
                        >
                          <Printer className="h-4 w-4" />
                          Print / Download
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleDelete(selectedPrescription.id)}
                          className="h-10 border-destructive/20 hover:bg-destructive/10 text-destructive font-bold text-xs rounded-lg flex items-center gap-1.5 bg-white"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </div>

                    {/* Inner wrapper for print targeting */}
                    <div id="print-prescription-area">
                      <PrescriptionPreview data={selectedPrescription.payload} />
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center p-8 text-center text-on-surface-variant">
                    <div className="max-w-xs space-y-2">
                      <FileText className="h-10 w-10 text-primary/30 mx-auto" />
                      <h5 className="font-bold text-base text-on-surface">No Prescription Selected</h5>
                      <p className="text-xs">Select a prescription from the history list to preview details, download, or delete it.</p>
                    </div>
                  </div>
                )}
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        )}
      </div>

      {/* Mobile Details Modal (dialog overlay) */}
      <Dialog open={isMobileDetailOpen} onOpenChange={setIsMobileDetailOpen}>
        <DialogContent className="max-w-2xl bg-white border border-outline-variant rounded-xl p-6 mb-18">
          <DialogHeader className="border-b border-outline-variant/30 pb-3 mb-4 flex flex-row items-center justify-between">
            <DialogTitle className="text-lg font-bold text-primary">
              Prescription Detail {selectedPrescription ? `#${selectedPrescription.id}` : ''}
            </DialogTitle>
          </DialogHeader>

          {selectedPrescription && (
            <div className="space-y-4">
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={handlePrint}
                  className="h-10 border-outline-variant hover:bg-surface-container-low text-on-surface-variant font-bold text-xs rounded-lg flex items-center gap-1.5 flex-1 bg-white justify-center"
                >
                  <Printer className="h-4 w-4" />
                  Print / Download
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleDelete(selectedPrescription.id)}
                  className="h-10 border-destructive/20 hover:bg-destructive/10 text-destructive font-bold text-xs rounded-lg flex items-center gap-1.5 flex-1 bg-white justify-center"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto pr-1" id="print-prescription-area">
                <PrescriptionPreview data={selectedPrescription.payload} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}