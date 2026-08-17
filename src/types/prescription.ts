export interface MedicineItem {
  name: string;
  frequency: string; 
  duration: string; 
  timing: string;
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
  id?: number; // DB primary key
  name?: string;
  age?: number;
  weight?: number;
  MobileNo?: number;
  gender?: 'male' | 'female' | 'other';
  medicalHistory?: MedicalHistory;
}

export interface PrescribePatient {
  doctorChamberAddressId?: number; // DB primary key for selected address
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

export interface SavedPrescription {
  id: string;
  createdAt: string;
  payload: PrescriptionPayload;
}

export type CreateSection =
  | 'basic'
  | 'chief'
  | 'history'
  | 'investigation'
  | 'medicine';
