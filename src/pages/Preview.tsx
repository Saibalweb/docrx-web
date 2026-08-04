import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Share2, 
  Edit3, 
  CheckCircle2, 
  Building2, 
  FileText, 
  Loader2,
  FileQuestion,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { PrescriptionPreview } from '@/components/prescription/PrescriptionPreview';
import type { PrescriptionPayload } from '@/types/prescription';
import type { DBAddressItem } from '@/services/profileService';
import { useAppSelector } from '@/store/hooks';
import { supabase } from '@/lib/supabase';
import { SavedPrescription } from '@/constants/mockPrescriptions';

export default function PreviewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const user = useAppSelector((state) => state.auth.user);
  const addresses = useAppSelector((state) => state.auth.addresses);

  // Extract prescription ID from path param (:id), query param (?id=), or state payload
  const statePayload = (location.state as { payload?: PrescriptionPayload; selectedAddress?: DBAddressItem; id?: string })?.payload;
  const stateAddress = (location.state as { payload?: PrescriptionPayload; selectedAddress?: DBAddressItem; id?: string })?.selectedAddress;
  const stateId = (location.state as { payload?: PrescriptionPayload; selectedAddress?: DBAddressItem; id?: string })?.id;

  const prescriptionId = params.id || searchParams.get('id') || stateId;

  const [data, setData] = useState<PrescriptionPayload | null>(statePayload || null);
  const [selectedAddress, setSelectedAddress] = useState<DBAddressItem | null>(stateAddress || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Fetch prescription by prescriptionId if present and no state payload was passed
  useEffect(() => {
    if (statePayload) {
      setData(statePayload);
      if (stateAddress) setSelectedAddress(stateAddress);
      return;
    }

    if (!prescriptionId) {
      setData(null);
      return;
    }

    const fetchPrescriptionById = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        // 1. First check localStorage saved prescriptions
        const saved = localStorage.getItem('docrx_prescriptions');
        if (saved) {
          try {
            const parsed = JSON.parse(saved) as SavedPrescription[];
            const found = parsed.find(
              (p) => String(p.id).toLowerCase() === String(prescriptionId).toLowerCase()
            );
            if (found) {
              setData(found.payload);
              if (addresses && addresses.length > 0) {
                setSelectedAddress(addresses[0]);
              }
              setLoading(false);
              return;
            }
          } catch (e) {
            console.error('Error parsing local prescriptions', e);
          }
        }

        // 2. Fallback to Supabase database query if numeric ID
        const numericId = parseInt(prescriptionId, 10);
        if (!isNaN(numericId)) {
          const { data: rx, error: rxErr } = await supabase
            .from('prescription')
            .select(`
              *,
              patient (*),
              medicine_pres (*)
            `)
            .eq('id', numericId)
            .single();

          if (rxErr || !rx) {
            throw rxErr || new Error('Prescription not found');
          }

          const patientObj = rx.patient;
          const medicines = rx.medicine_pres || [];

          const fetchedPayload: PrescriptionPayload = {
            patientDetails: {
              id: patientObj?.id,
              name: patientObj?.name || '',
              age: patientObj?.age || 0,
              gender: patientObj?.gender || 'male',
              weight: patientObj?.weight ? String(patientObj.weight) : '',
              MobileNo: patientObj?.mobile_no ? Number(patientObj.mobile_no) : undefined,
              medicalHistory: {}
            },
            prescribePatient: {
              doctorChamberAddressId: rx.doctor_chamber_add || undefined,
              cheifComplaint: rx.cheif_complaint || [],
              diagonosis: rx.diagonosis || [],
              investigationDone: rx.investigation_done || [],
              investigationNeeded: rx.investigation_needed || [],
              extraTreatmentAdvice: rx.extra_treatment_advice || '',
              medicinePrescribed: medicines.map((m: any) => ({
                name: m.name,
                frequency: m.frequency,
                duration: m.duration,
                timing: m.timing,
                otherAdviseOnMedicine: m.other_advice || ''
              }))
            }
          };

          setData(fetchedPayload);

          // Find matching address
          if (addresses && rx.doctor_chamber_add) {
            const matchedAddr = addresses.find((a) => a.id === rx.doctor_chamber_add);
            if (matchedAddr) setSelectedAddress(matchedAddr);
            else if (addresses.length > 0) setSelectedAddress(addresses[0]);
          } else if (addresses && addresses.length > 0) {
            setSelectedAddress(addresses[0]);
          }
        } else {
          setFetchError(`No prescription found matching ID #${prescriptionId}`);
        }
      } catch (err: any) {
        console.error('Failed to fetch prescription by ID:', err);
        setFetchError(`Prescription #${prescriptionId} could not be loaded.`);
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptionById();
  }, [prescriptionId, statePayload, stateAddress, addresses]);

  const hasData = Boolean(data);

  const handlePrint = () => {
    if (!hasData) return;
    window.print();
  };

  const handleDownload = () => {
    if (!hasData) return;
    toast({
      title: 'Downloading Prescription',
      description: 'Generating digital PDF of the prescription...',
    });
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const handleShare = () => {
    if (!hasData) return;
    if (navigator.share) {
      navigator.share({
        title: 'DocRx Prescription',
        text: `Prescription for ${data?.patientDetails.name || 'Patient'}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: 'Link Copied',
        description: 'Prescription preview link copied to clipboard.',
      });
    }
  };

  const handleConfirmAndSend = () => {
    if (!hasData) return;
    toast({
      title: 'Prescription Confirmed & Sent',
      description: `Prescription for ${data?.patientDetails.name || 'Patient'} has been finalized.`,
    });
    navigate('/recent');
  };

  return (
    <>
      <Helmet>
        <title>DocRx — Prescription Preview</title>
        <meta name="description" content="Preview, print, and confirm medical prescription." />
        <link rel="canonical" href="/preview" />
        <style>{`
          @media print {
            body * {
              visibility: hidden !important;
            }
            #preview-document-container, #preview-document-container * {
              visibility: visible !important;
            }
            #preview-document-container {
              position: absolute;
              left: 0;
              top: 0;
              width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
              box-shadow: none !important;
              border: none !important;
            }
            header, .no-print {
              display: none !important;
            }
          }
        `}</style>
      </Helmet>

      <div className="min-h-screen bg-[#f0f3ff] dark:bg-background text-on-surface pb-16">
        {/* Sub-header Bar */}
        <div className="bg-white dark:bg-surface border-b border-outline-variant/40 sticky top-0 z-30 shadow-sm">
          <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate(-1)}
                className="rounded-full text-on-surface-variant hover:bg-surface-container"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="flex flex-col">
                <h1 className="text-base font-bold text-primary dark:text-inverse-primary leading-tight">
                  Prescription Preview
                </h1>
                <span className="text-[11px] text-on-surface-variant font-medium">
                  {prescriptionId ? `Ref: #${prescriptionId}` : 'No Prescription Selected'}
                </span>
              </div>
            </div>

            {/* Clinic Info Header detail */}
            <div className="hidden sm:flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span className="text-xs font-bold text-primary flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {selectedAddress?.dispensaryName || 'Clinic Mode'}
                </span>
                <span className="text-[10px] text-on-surface-variant">
                  {selectedAddress?.streetName ? `${selectedAddress.streetName}, ${selectedAddress.city}` : 'Central District'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-6">
          {/* Breadcrumbs & Action Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 text-on-surface-variant text-sm font-medium">
              <button 
                onClick={() => navigate('/recent')}
                className="hover:text-primary flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Records
              </button>
              <span className="text-outline">/</span>
              <span className="font-bold text-primary">
                {hasData ? 'Draft Preview' : 'No Data'}
              </span>
            </div>

            {/* Floating/Top Action Toolbar — Every action button blocked if no data */}
            <div className="flex flex-wrap items-center gap-2 md:gap-3 bg-white p-2 rounded-2xl border border-outline-variant/40 shadow-sm">
              <Button
                variant="ghost"
                size="icon"
                onClick={handlePrint}
                disabled={!hasData || loading}
                className="hover:bg-surface-container text-on-surface-variant rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
                title={hasData ? "Print" : "No prescription data to print"}
              >
                <Printer className="h-5 w-5" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleDownload}
                disabled={!hasData || loading}
                className="hover:bg-surface-container text-on-surface-variant rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
                title={hasData ? "Download" : "No prescription data to download"}
              >
                <Download className="h-5 w-5" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleShare}
                disabled={!hasData || loading}
                className="hover:bg-surface-container text-on-surface-variant rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
                title={hasData ? "Share" : "No prescription data to share"}
              >
                <Share2 className="h-5 w-5" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/create')}
                disabled={!hasData || loading}
                className="hover:bg-surface-container text-on-surface-variant rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
                title={hasData ? "Edit Prescription" : "No prescription data to edit"}
              >
                <Edit3 className="h-5 w-5" />
              </Button>

              <div className="w-px h-6 bg-outline-variant/40 mx-1 hidden sm:block"></div>

              <Button
                onClick={handleConfirmAndSend}
                disabled={!hasData || loading}
                className="bg-primary hover:bg-primary-container text-white font-bold text-xs sm:text-sm px-5 h-11 rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm & Send
              </Button>
            </div>
          </div>

          {/* Main Content Body */}
          <div className="max-w-[860px] mx-auto" id="preview-document-container">
            {loading ? (
              <div className="bg-white rounded-2xl border border-outline-variant/40 p-16 text-center shadow-sm space-y-4">
                <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto" />
                <p className="text-sm font-semibold text-on-surface-variant">Loading prescription details...</p>
              </div>
            ) : hasData ? (
              <>
                <PrescriptionPreview data={data!} selectedAddress={selectedAddress} />
                <p className="text-center text-xs text-on-surface-variant mt-6 italic">
                  End of Prescription Document Preview
                </p>
              </>
            ) : (
              <div className="bg-white rounded-2xl border border-outline-variant/40 p-12 text-center shadow-sm space-y-4">
                <div className="w-16 h-16 bg-surface-container-high/60 text-outline rounded-full flex items-center justify-center mx-auto">
                  <FileQuestion className="h-8 w-8 text-on-surface-variant/50" />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <h3 className="text-lg font-bold text-on-surface">No Prescription Data To Preview</h3>
                  <p className="text-xs text-on-surface-variant font-medium">
                    {fetchError || "No prescription ID was provided. Please pass a prescription ID (e.g. /preview/123 or /preview?id=123) or select a prescription from your history records."}
                  </p>
                </div>
                <div className="pt-2 flex justify-center gap-3">
                  <Button
                    onClick={() => navigate('/recent')}
                    className="bg-primary text-white font-bold text-xs rounded-xl px-5 h-10 hover:bg-primary-container"
                  >
                    View Prescription History
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate('/create')}
                    className="border-outline-variant text-on-surface-variant font-bold text-xs rounded-xl px-5 h-10 hover:bg-surface-container-low"
                  >
                    Create New Prescription
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
