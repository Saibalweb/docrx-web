import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Trash2,
  Eye,
  Pencil,
  Printer,
  Download,
  History,
  Filter,
  Calendar,
  Plus,
  User,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from '@/components/ui/pagination';
import type { SavedPrescription } from '@/types/prescription';
import { getPrescriptionsByDoctorId, deletePrescriptionById } from '@/services/prescriptionService';
import { formatRxNumber } from '@/lib/utils';
import { useAppSelector } from '@/store/hooks';
import { useToast } from '@/hooks/use-toast';

type StatusFilter = 'all' | 'sent' | 'draft' | 'printed' | 'revoked';
type Status = 'sent' | 'draft' | 'printed' | 'revoked';

const PAGE_SIZE = 10;

function deriveStatus(px: SavedPrescription): Status {
  const diagnosis = px.payload.prescribePatient.diagonosis || [];
  const meds = px.payload.prescribePatient.medicinePrescribed || [];
  if (diagnosis.some(d => d.toLowerCase().includes('pending'))) return 'draft';
  if (meds.length === 0) return 'draft';
  return 'sent';
}

const STATUS_STYLES: Record<Status, string> = {
  sent: 'bg-[#e6f4ea] text-[#1e7e34] border-[#c3e6cb]',
  draft: 'bg-[#fff4e5] text-[#b25e09] border-[#ffe0b2]',
  printed: 'bg-[#e8f0fe] text-[#1a56db] border-[#c3dafe]',
  revoked: 'bg-[#fde8e8] text-[#c81e1e] border-[#f8d0d0]'
};

const STATUS_DOT: Record<Status, string> = {
  sent: 'bg-[#38a169]',
  draft: 'bg-[#d69e2e]',
  printed: 'bg-[#3182ce]',
  revoked: 'bg-[#e53e3e]'
};

export default function RecentPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const userInfo = useAppSelector((state) => state.auth.userInfo);
  const authInitialized = useAppSelector((state) => state.auth.initialized);
  const doctorId = userInfo?.id ? Number(userInfo.id) : null;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [appliedStatus, setAppliedStatus] = useState<StatusFilter>('all');
  const [appliedDate, setAppliedDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: prescriptions = [], isPending, isError, error, refetch } = useQuery({
    queryKey: ['prescriptions', doctorId],
    queryFn: async () =>
      Promise.race([
        getPrescriptionsByDoctorId(doctorId as number),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Request timed out. Please try again.')), 30000)
        ),
      ]),
    enabled: doctorId != null,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  const loading = doctorId != null ? isPending : !authInitialized;

  const filtered = useMemo(() => {
    return prescriptions.filter((px) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        px.payload.patientDetails.name?.toLowerCase().includes(q) ||
        px.id.toLowerCase().includes(q) ||
        formatRxNumber(px.id).toLowerCase().includes(q) ||
        px.payload.prescribePatient.medicinePrescribed?.some(m =>
          m.name.toLowerCase().includes(q)
        ) ||
        px.payload.prescribePatient.diagonosis?.some(d =>
          d.toLowerCase().includes(q)
        );

      const status = deriveStatus(px);
      const matchesStatus = appliedStatus === 'all' || status === appliedStatus;

      const matchesDate = !appliedDate || formatDate(px.createdAt) === formatDate(appliedDate);

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [prescriptions, searchQuery, appliedStatus, appliedDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleApply = () => {
    setAppliedStatus(statusFilter);
    setAppliedDate(dateFilter);
    setCurrentPage(1);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deletePrescriptionById(Number(id));
      queryClient.setQueryData<SavedPrescription[]>(['prescriptions', doctorId], (prev) =>
        (prev ?? []).filter((p) => p.id !== id)
      );
      toast({
        title: 'Prescription Deleted',
        description: `Prescription ${formatRxNumber(id)} has been deleted.`,
      });
    } catch (err) {
      console.error('Failed to delete prescription:', err);
      toast({
        title: 'Delete Failed',
        description: `Could not delete prescription ${formatRxNumber(id)}.`,
        variant: 'destructive'
      });
    }
  };

  const handleView = (px: SavedPrescription) => {
    navigate(`/preview/${px.publicId}`, {
      state: { payload: px.payload, id: px.id, selectedAddress: px.chamberAddress ?? undefined }
    });
  };

  const handlePrint = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.print();
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast({ title: 'Download', description: 'Preparing PDF download...' });
    setTimeout(() => window.print(), 400);
  };

  function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatTime(iso: string) {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  function pageNumbers(current: number, total: number): (number | '...')[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 4) return [1, 2, 3, 4, 5, '...', total];
    if (current >= total - 3) return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
    return [1, '...', current - 1, current, current + 1, '...', total];
  }

  return (
    <>
      <Helmet>
        <title>DocRx — Prescription History</title>
        <meta name="description" content="View and manage recent medical prescriptions." />
        <link rel="canonical" href="/recent" />
      </Helmet>

      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-8 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant/30 pb-6">
          <div>
            <h1 className="text-[28px] leading-9 font-bold tracking-[-0.01em] text-on-surface">
              History
            </h1>
            <p className="text-base leading-6 text-on-surface-variant mt-1">
              Search and view details of previously issued prescriptions.
            </p>
          </div>
          <div className="flex items-center gap-2 font-['Inter'] text-xs font-medium tracking-[0.01em] text-on-surface-variant bg-white border border-outline-variant/50 px-4 py-2.5 rounded-xl shadow-sm self-start md:self-auto">
            <Calendar className="h-3.5 w-3.5" />
            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            <span className="mx-1 text-outline-variant">•</span>
            Total Saved: {loading ? '—' : prescriptions.length}
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center bg-white p-4 rounded-2xl border border-outline-variant/40 shadow-sm">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant/60" />
            <Input
              type="text"
              placeholder="Search Records"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="pl-10 h-11 w-full border-outline-variant/60 focus:border-[#005eb8] focus:ring-2 focus:ring-[#005eb8]/15 rounded-lg bg-[#f0f3ff]/50 text-sm"
            />
          </div>

          {/* Status filter */}
          <div className="w-full lg:w-44">
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
              <SelectTrigger className="h-11 border-outline-variant/60 rounded-lg text-sm bg-white">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="printed">Printed</SelectItem>
                <SelectItem value="revoked">Revoked</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date filter */}
          <div className="w-full lg:w-44">
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-11 border-outline-variant/60 rounded-lg text-sm bg-white text-on-surface-variant"
            />
          </div>

          {/* Apply */}
          <Button
            onClick={handleApply}
            className="h-11 px-5 bg-[#005eb8] hover:bg-[#00478d] text-white font-semibold text-sm rounded-lg flex items-center gap-2 shadow-sm whitespace-nowrap"
          >
            <Filter className="h-4 w-4" />
            Apply
          </Button>
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-2xl border border-outline-variant/40 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-16 text-center space-y-4">
              <Loader2 className="h-10 w-10 text-[#005eb8] animate-spin mx-auto" />
              <p className="text-sm font-semibold text-on-surface-variant">Loading your prescriptions...</p>
            </div>
          ) : error ? (
            <div className="p-16 text-center space-y-4">
              <div className="w-14 h-14 bg-[#fde8e8] rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="h-7 w-7 text-[#c81e1e]" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base leading-6 font-semibold text-on-surface">Failed to Load Prescriptions</h4>
                <p className="text-sm leading-5 text-on-surface-variant max-w-md mx-auto">
                  {error instanceof Error ? error.message : 'Could not load your prescription history. Please try again.'}
                </p>
              </div>
              <Button
                onClick={() => refetch()}
                className="h-10 px-5 bg-[#005eb8] hover:bg-[#00478d] text-white font-semibold text-sm rounded-lg"
              >
                Retry
              </Button>
            </div>
          ) : prescriptions.length === 0 ? (
            <div className="p-16 text-center space-y-4">
              <div className="w-14 h-14 bg-[#e7eeff] rounded-full flex items-center justify-center mx-auto">
                <History className="h-7 w-7 text-[#005eb8]" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base leading-6 font-semibold text-on-surface">No Prescriptions Yet</h4>
                <p className="text-sm leading-5 text-on-surface-variant max-w-md mx-auto">
                  You haven't issued any prescriptions yet. Create your first prescription to see it here.
                </p>
              </div>
              <Button
                onClick={() => navigate('/create')}
                className="h-10 px-5 bg-[#005eb8] hover:bg-[#00478d] text-white font-semibold text-sm rounded-lg flex items-center gap-2 mx-auto"
              >
                <Plus className="h-4 w-4" />
                Create Prescription
              </Button>
            </div>
          ) : paged.length === 0 ? (
            <div className="p-16 text-center">
              <History className="h-12 w-12 text-[#005eb8]/25 mx-auto mb-4" />
              <h4 className="text-base leading-6 font-semibold text-on-surface">No Prescriptions Found</h4>
              <p className="text-sm leading-5 text-on-surface-variant mt-1 max-w-md mx-auto">
                We couldn't find any prescriptions matching your criteria. Try adjusting your search or filter.
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-outline-variant/30 bg-[#f0f3ff]/60 hover:bg-[#f0f3ff]/60">
                    <TableHead className="font-['Inter'] text-xs font-semibold uppercase tracking-[0.04em] leading-[14px] text-on-surface-variant h-11 px-5">
                      Patient Information
                    </TableHead>
                    <TableHead className="font-['Inter'] text-xs font-semibold uppercase tracking-[0.04em] leading-[14px] text-on-surface-variant h-11">
                      Age / Gender
                    </TableHead>
                    <TableHead className="font-['Inter'] text-xs font-semibold uppercase tracking-[0.04em] leading-[14px] text-on-surface-variant h-11">
                      Last Updated
                    </TableHead>
                    <TableHead className="font-['Inter'] text-xs font-semibold uppercase tracking-[0.04em] leading-[14px] text-on-surface-variant h-11">
                      Status
                    </TableHead>
                    <TableHead className="font-['Inter'] text-xs font-semibold uppercase tracking-[0.04em] leading-[14px] text-on-surface-variant h-11 text-right pr-5">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map((px) => {
                    const status = deriveStatus(px);
                    const meds = px.payload.prescribePatient.medicinePrescribed || [];
                    const diagnosis = px.payload.prescribePatient.diagonosis || [];
                    const isPending = diagnosis.some(d => d.toLowerCase().includes('pending')) || meds.length === 0;
                    const subText = isPending
                      ? (diagnosis.find(d => d.toLowerCase().includes('pending')) || 'Pending Diagnosis')
                      : meds[0]?.name + (meds.length > 1 ? ` +${meds.length - 1} more` : '');

                    return (
                      <TableRow
                        key={px.id}
                        onClick={() => handleView(px)}
                        className="border-b border-outline-variant/20 hover:bg-[#f0f3ff]/50 cursor-pointer transition-colors"
                      >
                        {/* Patient */}
                        <TableCell className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#e7eeff] flex items-center justify-center shrink-0">
                              <User className="h-4 w-4 text-[#005eb8]" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-base leading-6 font-semibold text-on-surface truncate">
                                {px.payload.patientDetails.name || 'Unknown Patient'}
                              </p>
                              <p className="font-['Inter'] text-xs leading-4 font-medium tracking-[0.01em] text-on-surface-variant/70 truncate mt-1">
                                <span className="text-[#005eb8]">{formatRxNumber(px.id)}</span>
                                <span className="mx-1.5 text-outline-variant">•</span>
                                {subText}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        {/* Age / Gender */}
                        <TableCell className="py-4 text-sm leading-5 text-on-surface-variant">
                          {px.payload.patientDetails.age} / {capitalize(px.payload.patientDetails.gender)}
                        </TableCell>

                        {/* Date */}
                        <TableCell className="py-4">
                          <p className="text-sm leading-5 font-medium text-on-surface-variant">
                            {formatDate(px.createdAt)}
                          </p>
                          <p className="font-['Inter'] text-[11px] leading-4 text-on-surface-variant/60 mt-0.5">
                            {formatTime(px.createdAt)}
                          </p>
                        </TableCell>

                        {/* Status */}
                        <TableCell className="py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-['Inter'] text-xs font-semibold tracking-[0.01em] border ${STATUS_STYLES[status]}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[status]}`} />
                            {capitalize(status)}
                          </span>
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="py-4 pr-5">
                          <div
                            className="flex items-center justify-end gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={() => handleView(px)}
                              className="p-2 rounded-lg text-on-surface-variant/70 hover:text-[#005eb8] hover:bg-[#e7eeff] transition-colors"
                              title="View prescription"
                            >
                              <Eye className="h-4 w-4" />
                            </button>

                            {status === 'sent' && (
                              <button
                                onClick={handleDownload}
                                className="p-2 rounded-lg text-on-surface-variant/70 hover:text-[#005eb8] hover:bg-[#e7eeff] transition-colors"
                                title="Download"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                            )}

                            {status === 'draft' && (
                              <>
                                <button
                                  onClick={() => navigate('/create', { state: { payload: px.payload, id: px.id } })}
                                  className="p-2 rounded-lg text-on-surface-variant/70 hover:text-[#005eb8] hover:bg-[#e7eeff] transition-colors"
                                  title="Edit"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={(e) => handleDelete(px.id, e)}
                                  className="p-2 rounded-lg text-on-surface-variant/70 hover:text-[#c81e1e] hover:bg-[#fde8e8] transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}

                            {status === 'printed' && (
                              <button
                                onClick={handlePrint}
                                className="p-2 rounded-lg text-on-surface-variant/70 hover:text-[#005eb8] hover:bg-[#e7eeff] transition-colors"
                                title="Print"
                              >
                                <Printer className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {/* Pagination footer */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-outline-variant/20">
                <p className="font-['Inter'] text-xs font-medium tracking-[0.01em] text-on-surface-variant">
                  Showing {paged.length} of {filtered.length} prescriptions
                </p>
                <Pagination className="mx-0 w-auto">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => { e.preventDefault(); setCurrentPage(p => Math.max(1, p - 1)); }}
                        className={currentPage === 1 ? 'pointer-events-none opacity-40' : ''}
                      />
                    </PaginationItem>
                    {pageNumbers(currentPage, totalPages).map((page, i) =>
                      page === '...' ? (
                        <PaginationItem key={`ellipsis-${i}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={page}>
                          <PaginationLink
                            href="#"
                            isActive={page === currentPage}
                            onClick={(e) => { e.preventDefault(); setCurrentPage(page as number); }}
                            className={page === currentPage ? 'border-[#005eb8] text-[#005eb8]' : ''}
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    )}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => { e.preventDefault(); setCurrentPage(p => Math.min(totalPages, p + 1)); }}
                        className={currentPage === totalPages ? 'pointer-events-none opacity-40' : ''}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => navigate('/create')}
        className="fixed bottom-24 lg:bottom-8 right-6 z-40 w-14 h-14 rounded-full bg-[#005eb8] hover:bg-[#00478d] text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center active:scale-95"
        title="New Prescription"
      >
        <Plus className="h-6 w-6" />
      </button>
    </>
  );
}

function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
