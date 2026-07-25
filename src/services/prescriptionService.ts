import { supabase } from "@/lib/supabase";
import type { PrescriptionPayload, MedicalHistory, MedicineItem } from "@/types/prescription";

export interface DBPatient {
  id: number;
  created_at?: string;
  doctor_id: number | null;
  name: string;
  age: number;
  weight: number | null;
  mobile_no: string | null;
  gender: 'male' | 'female' | 'other';
}

export interface DBMedicalHistory {
  id: number;
  patient_id: number;
  created_at?: string;
  updated_at?: string;
  chronic_disease: string[] | null;
  allergy: string[] | null;
  family_disease: string[] | null;
  previous_surgery: string[] | null;
  drug_history: string[] | null;
  social_history: string[] | null;
}

// Utility to parse comma-separated string to string array for Postgres
function stringToArray(val?: string): string[] {
  if (!val) return [];
  return val.split(',').map(s => s.trim()).filter(Boolean);
}

// Utility to join string array back into comma-separated string
function arrayToString(arr?: string[] | null): string {
  if (!arr || !Array.isArray(arr)) return '';
  return arr.join(', ');
}

/**
 * Searches for an existing patient under a specific doctor by mobile number.
 * Also retrieves their medical history if it exists.
 */
export async function findPatientByMobile(
  doctorId: number,
  mobileNo: string
): Promise<{ patient: DBPatient; medicalHistory: MedicalHistory } | null> {
  if (!mobileNo || mobileNo.trim() === '') return null;

  const { data: patient, error: patientError } = await supabase
    .from("patient")
    .select("*")
    .eq("doctor_id", doctorId)
    .eq("mobile_no", mobileNo.trim())
    .maybeSingle();

  if (patientError) {
    console.error("Error finding patient by mobile:", patientError);
    return null;
  }

  if (!patient) return null;

  // Fetch medical history for this patient
  const { data: history, error: historyError } = await supabase
    .from("medical_history")
    .select("*")
    .eq("patient_id", patient.id)
    .maybeSingle();

  if (historyError) {
    console.error("Error fetching patient medical history:", historyError);
  }

  const medicalHistory: MedicalHistory = {};
  if (history) {
    medicalHistory.chronicDisease = arrayToString(history.chronic_disease);
    medicalHistory.allergy = arrayToString(history.allergy);
    medicalHistory.familyDisease = arrayToString(history.family_disease);
    medicalHistory.previousSurgery = arrayToString(history.previous_surgery);
    medicalHistory.socialHistory = arrayToString(history.social_history);
    medicalHistory.drugHistory = arrayToString(history.drug_history);
  }

  return {
    patient: patient as DBPatient,
    medicalHistory,
  };
}

/**
 * Saves a full prescription: creates/updates patient & medical history,
 * saves the prescription row, and saves all associated prescribed medicines.
 */
export async function savePrescriptionTransaction(
  doctorId: number,
  payload: PrescriptionPayload
): Promise<number> {
  const { patientDetails, prescribePatient } = payload;

  if (!patientDetails.name?.trim()) {
    throw new Error("Patient name is required.");
  }
  if (!patientDetails.age) {
    throw new Error("Patient age is required.");
  }
  if (!patientDetails.gender) {
    throw new Error("Patient gender is required.");
  }
  if (!prescribePatient.doctorChamberAddressId) {
    throw new Error("Chamber address is required.");
  }

  let patientId = patientDetails.id;

  // 1. Create or Update Patient record
  const patientData = {
    doctor_id: doctorId,
    name: patientDetails.name.trim(),
    age: patientDetails.age,
    weight: patientDetails.weight || null,
    mobile_no: patientDetails.MobileNo ? String(patientDetails.MobileNo) : null,
    gender: patientDetails.gender,
  };

  if (patientId) {
    const { error: updateError } = await supabase
      .from("patient")
      .update(patientData)
      .eq("id", patientId);
    if (updateError) throw updateError;
  } else {
    // Fallback: check if patient exists by mobile number for this doctor before creating new
    if (patientDetails.MobileNo) {
      const existing = await findPatientByMobile(doctorId, String(patientDetails.MobileNo));
      if (existing) {
        patientId = existing.patient.id;
        const { error: updateError } = await supabase
          .from("patient")
          .update(patientData)
          .eq("id", patientId);
        if (updateError) throw updateError;
      }
    }

    if (!patientId) {
      const { data: newPatient, error: insertError } = await supabase
        .from("patient")
        .insert([patientData])
        .select("id")
        .single();
      if (insertError) throw insertError;
      patientId = newPatient.id;
    }
  }

  // 2. Create or Update Medical History record
  const history = patientDetails.medicalHistory || {};
  const historyData = {
    patient_id: patientId,
    chronic_disease: stringToArray(history.chronicDisease),
    allergy: stringToArray(history.allergy),
    family_disease: stringToArray(history.familyDisease),
    previous_surgery: stringToArray(history.previousSurgery),
    drug_history: stringToArray(history.drugHistory),
    social_history: stringToArray(history.socialHistory),
    updated_at: new Date().toISOString()
  };

  // Upsert medical history (using patient_id as search key or match constraint)
  const { error: historyError } = await supabase
    .from("medical_history")
    .upsert(historyData, { onConflict: "patient_id" });
  if (historyError) throw historyError;

  // 3. Create Prescription record
  const prescriptionData = {
    patient_id: patientId,
    doctor_id: doctorId,
    doctor_chamber_add: prescribePatient.doctorChamberAddressId,
    investigation_done: prescribePatient.investigationDone || [],
    investigation_needed: prescribePatient.investigationNeeded || [],
    cheif_complaint: prescribePatient.cheifComplaint || [],
    diagonosis: prescribePatient.diagonosis || [],
    medicine_prescribed: "Prescribed", // Placeholder required by database NOT NULL constraint
    extra_treatment_advice: prescribePatient.extraTreatmentAdvice || "", // NOT NULL, default to empty string
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const { data: newPrescription, error: rxError } = await supabase
    .from("prescription")
    .insert([prescriptionData])
    .select("id")
    .single();

  if (rxError) throw rxError;
  const prescriptionId = newPrescription.id;

  // 4. Create prescribed medicines
  const medicines = prescribePatient.medicinePrescribed || [];
  if (medicines.length > 0) {
    const medicinesData = medicines.map((m: MedicineItem) => ({
      prescription_id: prescriptionId,
      name: m.name,
      frequency: m.frequency,
      duration: m.duration,
      timing: m.timing,
      other_advice: m.otherAdviseOnMedicine || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));

    const { error: medError } = await supabase
      .from("medicine_pres")
      .insert(medicinesData);

    if (medError) throw medError;
  }

  return prescriptionId;
}
