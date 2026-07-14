import type { PrescriptionPayload } from '@/types/prescription';

export interface SavedPrescription {
  id: string;
  createdAt: string;
  payload: PrescriptionPayload;
}

export const MOCK_PRESCRIPTIONS: SavedPrescription[] = [
  {
    id: 'PX-88220',
    createdAt: '2026-07-14T10:30:00.000Z',
    payload: {
      patientDetails: {
        name: 'Marcus Thorne',
        age: 45,
        weight: 78,
        MobileNo: 9876543220,
        gender: 'male',
        medicalHistory: {
          chronicDisease: 'None declared',
          allergy: 'None known',
        }
      },
      prescribePatient: {
        doctorChamberAddress: 'Suite 204, MedCity Tower',
        investigationDone: ['BP 138/88', 'Pulse 72'],
        investigationNeeded: ['ECG', 'Echocardiogram', 'Lipid Profile'],
        cheifComplaint: ['Chest discomfort', 'Mild shortness of breath on exertion'],
        diagonosis: ['Pending Diagnosis'],
        medicinePrescribed: [],
        extraTreatmentAdvice: 'Avoid strenuous physical activity until cardiac evaluation reports are available. Follow up immediately if chest pain worsens.'
      }
    }
  },
  {
    id: 'PX-88219',
    createdAt: '2026-07-14T09:15:00.000Z',
    payload: {
      patientDetails: {
        name: 'Elena Rodriguez',
        age: 34,
        weight: 62,
        MobileNo: 9876543219,
        gender: 'female',
        medicalHistory: {
          chronicDisease: 'Hypertension (Controlled)',
          allergy: 'Penicillin (Severe rash)',
        }
      },
      prescribePatient: {
        doctorChamberAddress: 'Suite 204, MedCity Tower',
        investigationDone: ['BP 124/80', 'Temp 100.2 F'],
        investigationNeeded: ['CBC', 'Throat Swab Culture'],
        cheifComplaint: ['Severe sore throat', 'Fever for 3 days', 'Difficulty swallowing'],
        diagonosis: ['Acute Tonsillitis'],
        medicinePrescribed: [
          {
            name: 'Amoxicillin 500mg',
            frequency: '1-0-1',
            duration: '7 Days',
            timing: 'a/m',
            otherAdviseOnMedicine: 'Take with a full glass of water after food'
          },
          {
            name: 'Paracetamol 650mg',
            frequency: '1-1-1 (SOS)',
            duration: '3 Days',
            timing: 'a/m',
            otherAdviseOnMedicine: 'Only if fever or pain exceeds 99 F'
          }
        ],
        extraTreatmentAdvice: 'Warm saline gargles 3-4 times a day. Avoid cold foods or drinks. Complete the full course of antibiotics.'
      }
    }
  },
  {
    id: 'PX-88195',
    createdAt: '2026-07-13T16:45:00.000Z',
    payload: {
      patientDetails: {
        name: 'Aria Sterling',
        age: 29,
        weight: 55,
        MobileNo: 9876543195,
        gender: 'female',
        medicalHistory: {
          chronicDisease: 'Type 2 Diabetes Mellitus',
          familyDisease: 'Father - Diabetes, Mother - Hypertension',
        }
      },
      prescribePatient: {
        doctorChamberAddress: 'Suite 204, MedCity Tower',
        investigationDone: ['Fasting Blood Sugar: 142 mg/dL', 'HbA1c: 6.8%'],
        investigationNeeded: ['Renal Function Test', 'Lipid Panel'],
        cheifComplaint: ['Routine diabetic checkup', 'Increased thirst (polydipsia)'],
        diagonosis: ['Uncontrolled Type 2 Diabetes'],
        medicinePrescribed: [
          {
            name: 'Metformin 850mg',
            frequency: '0-1-0',
            duration: '1 Month',
            timing: 'b/m',
            otherAdviseOnMedicine: 'Take 15 minutes before lunch'
          }
        ],
        extraTreatmentAdvice: 'Maintain a strict low-carb, high-fiber diet. Engage in 30 minutes of aerobic exercise daily. Monitor blood sugar twice weekly.'
      }
    }
  },
  {
    id: 'PX-88156',
    createdAt: '2026-07-12T11:00:00.000Z',
    payload: {
      patientDetails: {
        name: 'Johnathan Doe',
        age: 52,
        weight: 85,
        MobileNo: 9876543156,
        gender: 'male',
        medicalHistory: {
          chronicDisease: 'Hypertension',
          drugHistory: 'Lisinopril 5mg daily',
        }
      },
      prescribePatient: {
        doctorChamberAddress: 'Suite 204, MedCity Tower',
        investigationDone: ['BP 154/96 (Avg)', 'Pulse 80'],
        investigationNeeded: ['Serum Electrolytes', 'Serum Creatinine'],
        cheifComplaint: ['Occasional morning headache', 'Frequent dizziness'],
        diagonosis: ['Hypertension - Stage 2'],
        medicinePrescribed: [
          {
            name: 'Lisinopril 10mg',
            frequency: '1-0-0',
            duration: '3 Months',
            timing: 'a/m',
            otherAdviseOnMedicine: 'Take in the morning daily'
          }
        ],
        extraTreatmentAdvice: 'Reduce salt intake to less than 2g per day. Restrict caffeine. Follow up in 2 weeks with a home blood pressure log.'
      }
    }
  },
  {
    id: 'PX-88150',
    createdAt: '2026-07-11T14:20:00.000Z',
    payload: {
      patientDetails: {
        name: 'Alex Thompson',
        age: 25,
        weight: 70,
        MobileNo: 9876543001,
        gender: 'male',
        medicalHistory: {
          allergy: 'Sulfa Drugs',
        }
      },
      prescribePatient: {
        doctorChamberAddress: 'Suite 204, MedCity Tower',
        investigationDone: ['Temp 99.1 F'],
        cheifComplaint: ['Severe dental pain', 'Swelling in the lower left jaw'],
        diagonosis: ['Periapical Abscess'],
        medicinePrescribed: [
          {
            name: 'Amoxicillin 500mg',
            frequency: '1-1-1',
            duration: '5 Days',
            timing: 'a/m',
            otherAdviseOnMedicine: 'Complete the full course'
          },
          {
            name: 'Ibuprofen 400mg',
            frequency: '1-0-1 (SOS)',
            duration: '3 Days',
            timing: 'a/m',
            otherAdviseOnMedicine: 'For pain relief'
          }
        ],
        extraTreatmentAdvice: 'Saltwater rinses 4 times daily. Urgent referral to Dentist for root canal therapy or extraction.'
      }
    }
  },
  {
    id: 'PX-88145',
    createdAt: '2026-07-10T15:10:00.000Z',
    payload: {
      patientDetails: {
        name: 'Sarah Jenkins',
        age: 38,
        weight: 68,
        MobileNo: 9876543002,
        gender: 'female',
        medicalHistory: {
          chronicDisease: 'Gestational Diabetes (Past)',
        }
      },
      prescribePatient: {
        doctorChamberAddress: 'Suite 204, MedCity Tower',
        investigationDone: ['Fasting: 130 mg/dL', 'PP: 185 mg/dL'],
        cheifComplaint: ['Fatigue', 'Increased urination at night (nocturia)'],
        diagonosis: ['Type 2 Diabetes Mellitus'],
        medicinePrescribed: [
          {
            name: 'Metformin 850mg',
            frequency: '1-0-1',
            duration: '1 Month',
            timing: 'a/m',
            otherAdviseOnMedicine: 'Take immediately after breakfast and dinner'
          }
        ],
        extraTreatmentAdvice: 'Start sugar-free diet. Limit carbohydrates. Review sugar log in 30 days.'
      }
    }
  },
  {
    id: 'PX-88130',
    createdAt: '2026-07-09T10:05:00.000Z',
    payload: {
      patientDetails: {
        name: 'Michael Vance',
        age: 60,
        weight: 74,
        MobileNo: 9876543003,
        gender: 'male',
        medicalHistory: {
          chronicDisease: 'Atrial Fibrillation',
          previousSurgery: 'Aortic Valve Replacement (2022)',
        }
      },
      prescribePatient: {
        doctorChamberAddress: 'Suite 204, MedCity Tower',
        investigationDone: ['INR: 1.8 (Below target of 2.0-3.0)'],
        investigationNeeded: ['PT/INR in 5 days'],
        cheifComplaint: ['Occasional heart palpitations', 'Shortness of breath'],
        diagonosis: ['Subtherapeutic Anticoagulation'],
        medicinePrescribed: [
          {
            name: 'Warfarin 5mg',
            frequency: '0-0-1',
            duration: '2 Weeks',
            timing: 'a/m',
            otherAdviseOnMedicine: 'Take at 6 PM daily. Maintain consistent vitamin K intake.'
          }
        ],
        extraTreatmentAdvice: 'Avoid green leafy vegetables in excess. Report any unusual bleeding or bruising immediately.'
      }
    }
  },
  {
    id: 'PX-88112',
    createdAt: '2026-07-08T12:30:00.000Z',
    payload: {
      patientDetails: {
        name: 'Emma Rodriguez',
        age: 48,
        weight: 64,
        MobileNo: 9876543004,
        gender: 'female',
        medicalHistory: {
          chronicDisease: 'Migraine',
        }
      },
      prescribePatient: {
        doctorChamberAddress: 'Suite 204, MedCity Tower',
        investigationDone: ['BP 146/92'],
        cheifComplaint: ['Dizziness', 'Tension headache for 2 days'],
        diagonosis: ['Essential Hypertension'],
        medicinePrescribed: [
          {
            name: 'Lisinopril 10mg',
            frequency: '1-0-0',
            duration: '1 Month',
            timing: 'a/m',
            otherAdviseOnMedicine: 'Check blood pressure daily'
          }
        ],
        extraTreatmentAdvice: 'Incorporate low salt diet and mild exercises. Review in 4 weeks.'
      }
    }
  },
  {
    id: 'PX-88100',
    createdAt: '2026-07-07T14:40:00.000Z',
    payload: {
      patientDetails: {
        name: 'David Chen',
        age: 42,
        weight: 80,
        MobileNo: 9876543005,
        gender: 'male',
        medicalHistory: {
          chronicDisease: 'Hypercholesterolemia',
        }
      },
      prescribePatient: {
        doctorChamberAddress: 'Suite 204, MedCity Tower',
        investigationDone: ['Total Cholesterol: 245 mg/dL', 'LDL: 162 mg/dL'],
        cheifComplaint: ['Dyslipidemia control', 'Follow up on lipid panel'],
        diagonosis: ['Hypercholesterolemia'],
        medicinePrescribed: [
          {
            name: 'Atorvastatin 20mg',
            frequency: '0-0-1',
            duration: '3 Months',
            timing: 'a/m',
            otherAdviseOnMedicine: 'Take at night before bed'
          }
        ],
        extraTreatmentAdvice: 'Limit saturated fats. Moderate exercise 45 minutes, 4 times a week. Re-check Lipid Profile in 3 months.'
      }
    }
  }
];
