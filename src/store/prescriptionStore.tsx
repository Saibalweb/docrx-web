import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { PrescriptionPayload, MedicineItem, MedicalHistory } from '@/types/prescription';

const STORAGE_KEY = 'docrx_payload';

const initialState: PrescriptionPayload = {
  patientDetails: {
    name: '',
    age: undefined,
    weight: undefined,
    MobileNo: undefined,
    gender: undefined,
    medicalHistory: {},
  },
  prescribePatient: {
    doctorChamberAddress: '',
    investigationDone: [],
    investigationNeeded: [],
    cheifComplaint: [],
    diagonosis: [],
    medicinePrescribed: [],
    extraTreatmentAdvice: '',
  },
};

function usePrescriptionInternal() {
  const [payload, setPayload] = useState<PrescriptionPayload>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PrescriptionPayload) : initialState;
    } catch {
      return initialState;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }, [payload]);

  const updatePatient = useCallback(
    (patch: Partial<PrescriptionPayload['patientDetails']>) => {
      setPayload((p) => ({ ...p, patientDetails: { ...p.patientDetails, ...patch } }));
    },
    []
  );

  const updateMedicalHistory = useCallback((patch: Partial<MedicalHistory>) => {
    setPayload((p) => ({
      ...p,
      patientDetails: {
        ...p.patientDetails,
        medicalHistory: { ...(p.patientDetails.medicalHistory || {}), ...patch },
      },
    }));
  }, []);

  const updatePrescribe = useCallback(
    (patch: Partial<PrescriptionPayload['prescribePatient']>) => {
      setPayload((p) => ({ ...p, prescribePatient: { ...p.prescribePatient, ...patch } }));
    },
    []
  );

  const addChiefComplaint = useCallback((c: string) => {
    setPayload((p) => ({
      ...p,
      prescribePatient: {
        ...p.prescribePatient,
        cheifComplaint: Array.from(new Set([...(p.prescribePatient.cheifComplaint || []), c])),
      },
    }));
  }, []);

  const removeChiefComplaint = useCallback((c: string) => {
    setPayload((p) => ({
      ...p,
      prescribePatient: {
        ...p.prescribePatient,
        cheifComplaint: (p.prescribePatient.cheifComplaint || []).filter((x) => x !== c),
      },
    }));
  }, []);

  const upsertMedicine = useCallback((item: MedicineItem, index?: number) => {
    setPayload((p) => {
      const list = [...(p.prescribePatient.medicinePrescribed || [])];
      if (typeof index === 'number') list[index] = item; else list.push(item);
      return { ...p, prescribePatient: { ...p.prescribePatient, medicinePrescribed: list } };
    });
  }, []);

  const deleteMedicine = useCallback((index: number) => {
    setPayload((p) => {
      const list = [...(p.prescribePatient.medicinePrescribed || [])];
      list.splice(index, 1);
      return { ...p, prescribePatient: { ...p.prescribePatient, medicinePrescribed: list } };
    });
  }, []);

  const reset = useCallback(() => setPayload(initialState), []);

  return {
    payload,
    setPayload,
    updatePatient,
    updateMedicalHistory,
    updatePrescribe,
    addChiefComplaint,
    removeChiefComplaint,
    upsertMedicine,
    deleteMedicine,
    reset,
  } as const;
}

export type PrescriptionStore = ReturnType<typeof usePrescriptionInternal>;

const PrescriptionContext = createContext<PrescriptionStore | null>(null);

export function PrescriptionProvider({ children }: { children: React.ReactNode }) {
  const value = usePrescriptionInternal();
  const memo = useMemo(() => value, [value]);
  return <PrescriptionContext.Provider value={memo}>{children}</PrescriptionContext.Provider>;
}

export function usePrescription() {
  const ctx = useContext(PrescriptionContext);
  if (!ctx) throw new Error('usePrescription must be used within PrescriptionProvider');
  return ctx;
}

