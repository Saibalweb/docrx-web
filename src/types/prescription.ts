export interface MedicineItem {
  name: string;
  frequency: string; // e.g., 1-0-1
  duration: string; // e.g., 1week
  timing: string; // e.g., a/m
  otherAdviseOnMedicine?: string;
}

export interface MedicalHistory {
  chronicDisease?: string;
  allergy?: string;
  familyDisease?: string;
  previousSurgery?: string;
  socialHistory?: string;
  drugHistory?: string;
}

export interface PatientDetails {
  name?: string;
  age?: number;
  weight?: number;
  MobileNo?: number;
  gender?: 'male' | 'female' | 'other';
  medicalHistory?: MedicalHistory;
}

export interface PrescribePatient {
  doctorChamberAddress?: string;
  investigationDone?: string[];
  investigationNeeded?: string[];
  cheifComplaint?: string[];
  diagonosis?: string[];
  medicinePrescribed?: MedicineItem[];
  extraTreatmentAdvice?: string;
}

export interface PrescriptionPayload {
  patientDetails: PatientDetails;
  prescribePatient: PrescribePatient;
}

export type CreateSection =
  | 'basic'
  | 'chief'
  | 'history'
  | 'investigation'
  | 'medicine';
