import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { PrescriptionPayload, MedicineItem, MedicalHistory } from '@/types/prescription';

const STORAGE_KEY = 'docrx_payload';

// Helper function to load state from localStorage
const loadState = (): PrescriptionPayload => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PrescriptionPayload) : initialState;
  } catch {
    return initialState;
  }
};

const initialState: PrescriptionPayload = {
  patientDetails: {
    id: undefined,
    name: '',
    age: undefined,
    weight: undefined,
    MobileNo: undefined,
    gender: undefined,
    medicalHistory: {},
  },
  prescribePatient: {
    doctorChamberAddressId: undefined,
    doctorChamberAddress: '',
    investigationDone: [],
    investigationNeeded: [],
    cheifComplaint: [],
    diagonosis: [],
    medicinePrescribed: [],
    extraTreatmentAdvice: '',
  },
};

export const prescriptionSlice = createSlice({
  name: 'prescription',
  initialState: loadState(),
  reducers: {
    updatePatient: (state, action: PayloadAction<Partial<PrescriptionPayload['patientDetails']>>) => {
      state.patientDetails = { ...state.patientDetails, ...action.payload };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    updateMedicalHistory: (state, action: PayloadAction<Partial<MedicalHistory>>) => {
      state.patientDetails.medicalHistory = { 
        ...(state.patientDetails.medicalHistory || {}), 
        ...action.payload 
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    updatePrescribe: (state, action: PayloadAction<Partial<PrescriptionPayload['prescribePatient']>>) => {
      state.prescribePatient = { ...state.prescribePatient, ...action.payload };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    addChiefComplaint: (state, action: PayloadAction<string>) => {
      const complaint = action.payload;
      if (!state.prescribePatient.cheifComplaint) {
        state.prescribePatient.cheifComplaint = [];
      }
      if (!state.prescribePatient.cheifComplaint.includes(complaint)) {
        state.prescribePatient.cheifComplaint.push(complaint);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    removeChiefComplaint: (state, action: PayloadAction<string>) => {
      const complaint = action.payload;
      if (state.prescribePatient.cheifComplaint) {
        state.prescribePatient.cheifComplaint = state.prescribePatient.cheifComplaint.filter(
          (x) => x !== complaint
        );
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    upsertMedicine: (state, action: PayloadAction<{ item: MedicineItem; index?: number }>) => {
      const { item, index } = action.payload;
      if (!state.prescribePatient.medicinePrescribed) {
        state.prescribePatient.medicinePrescribed = [];
      }
      
      if (typeof index === 'number') {
        state.prescribePatient.medicinePrescribed[index] = item;
      } else {
        state.prescribePatient.medicinePrescribed.push(item);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    deleteMedicine: (state, action: PayloadAction<number>) => {
      const index = action.payload;
      if (state.prescribePatient.medicinePrescribed) {
        state.prescribePatient.medicinePrescribed.splice(index, 1);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    resetPrescription: () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialState));
      return initialState;
    },
  },
});

export const {
  updatePatient,
  updateMedicalHistory,
  updatePrescribe,
  addChiefComplaint,
  removeChiefComplaint,
  upsertMedicine,
  deleteMedicine,
  resetPrescription,
} = prescriptionSlice.actions;

export default prescriptionSlice.reducer;