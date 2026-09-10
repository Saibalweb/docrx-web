import { supabase } from "@/lib/supabase";
import type { PrescriptionPayload, MedicalHistory, MedicineItem, SavedPrescription, DBChamberAddress } from "@/types/prescription";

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

/** Patient row enriched with the date of their most recent prescription. */
export interface DBPatientSearchResult extends DBPatient {
  last_visited?: string | null;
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

function arrayToString(arr?: string[] | null): string {
  if (!arr || !Array.isArray(arr)) return '';
  return arr.join(', ');
}

/**
 * Fetches the most recent medical history for a patient (patient_id is
 * non-unique, so multiple rows may exist) and maps it to the MedicalHistory shape.
 */
export async function fetchLatestMedicalHistory(patientId: number): Promise<MedicalHistory> {
  const { data: historyList, error: historyError } = await supabase
    .from("medical_history")
    .select("*")
    .eq("patient_id", patientId)
    .order("created_at", { ascending: false });

  if (historyError) {
    console.error("Error fetching patient medical history:", historyError);
  }

  const medicalHistory: MedicalHistory = {};
  const history = (historyList && historyList[0]) || null;
  if (history) {
    medicalHistory.chronicDisease = arrayToString(history.chronic_disease);
    medicalHistory.allergy = arrayToString(history.allergy);
    medicalHistory.familyDisease = arrayToString(history.family_disease);
    medicalHistory.previousSurgery = arrayToString(history.previous_surgery);
    medicalHistory.socialHistory = arrayToString(history.social_history);
    medicalHistory.drugHistory = arrayToString(history.drug_history);
  }

  return medicalHistory;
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

  const { data: patients, error: patientError } = await supabase
    .from("patient")
    .select("*")
    .eq("doctor_id", doctorId)
    .eq("mobile_no", mobileNo.trim())
    .order("created_at", { ascending: false });
  if (patientError) {
    console.error("Error finding patient by mobile:", patientError);
    return null;
  }

  // Mobile no is no longer unique per doctor, so there may be multiple patients.
  // Pick the most recently created one to prefill the form.
  const patient = (patients && patients[0]) || null;
  if (!patient) return null;

  const medicalHistory = await fetchLatestMedicalHistory(patient.id);

  return {
    patient: patient as DBPatient,
    medicalHistory,
  };
}

/**
 * Searches for existing patients under a specific doctor by name prefix
 * (case-insensitive, matches names starting with the query). Returns matches
 * newest first, capped at the given limit. Each result is enriched with
 * `last_visited` — the date of the patient's most recent prescription
 * (falls back to the patient's own created_at when none exists).
 */
export async function searchPatientsByName(
  doctorId: number,
  query: string,
  limit = 8
): Promise<DBPatientSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const { data, error } = await supabase
    .from("patient")
    .select("*")
    .eq("doctor_id", doctorId)
    .ilike("name", `${trimmed}%`)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error searching patients by name:", error);
    return [];
  }

  const patients = (data || []) as DBPatient[];
  if (patients.length === 0) return patients;

  // Fetch the most recent prescription date per patient in a single query.
  const ids = patients.map((p) => p.id);
  const { data: rxRows, error: rxError } = await supabase
    .from("prescription")
    .select("patient_id, created_at")
    .in("patient_id", ids)
    .order("created_at", { ascending: false });

  if (rxError) {
    console.error("Error fetching patient last-visit dates:", rxError);
    return patients;
  }

  const lastVisitByPatient = new Map<number, string>();
  for (const row of rxRows || []) {
    if (row.patient_id != null && !lastVisitByPatient.has(row.patient_id)) {
      lastVisitByPatient.set(row.patient_id, row.created_at);
    }
  }

  return patients.map((p) => ({
    ...p,
    last_visited: lastVisitByPatient.get(p.id) ?? p.created_at ?? null,
  }));
}

/**
 * Saves a full prescription: creates/updates patient & medical history,
 * saves the prescription row, and saves all associated prescribed medicines.
 */
export async function savePrescriptionTransaction(
  doctorId: number,
  payload: PrescriptionPayload
): Promise<{ id: number; publicId: string }> {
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
  const date = new Date().toISOString();
  let patientId = patientDetails.id;

  // 1. Create or Update Patient record
  const patientData = {
    created_at: date,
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
    // No patientId means the doctor chose to create a new patient for this mobile
    // number (see BasicForm). Insert a fresh patient row below so a duplicate
    // mobile no is treated as a distinct new patient.
    if (!patientId) {
      const { data: newPatient, error: insertError } = await supabase
        .from("patient")
        .insert(patientData)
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
    updated_at: date,
    created_at: date,
  };

  // Upsert medical history (using patient_id as search key or match constraint)
  const { error: historyError } = await supabase
    .from("medical_history")
    .insert(historyData);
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
    created_at: date,
    updated_at: date,
  };

  const { data: newPrescription, error: rxError } = await supabase
    .from("prescription")
    .insert([prescriptionData])
    .select("id, public_id")
    .single();

  if (rxError) throw rxError;
  const prescriptionId = newPrescription.id;
  const prescriptionPublicId = newPrescription.public_id;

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
      created_at: date,
      updated_at: date,
    }));

    const { error: medError } = await supabase
      .from("medicine_pres")
      .insert(medicinesData);

    if (medError) throw medError;
  }

  return { id: prescriptionId, publicId: prescriptionPublicId };
}

/**
 * Maps a joined prescription row (with patient, medical_history, medicine_pres)
 * to the SavedPrescription shape used across the UI.
 */
function normalizeChamberAddress(addr: Partial<DBChamberAddress> | Partial<DBChamberAddress>[] | null | undefined): DBChamberAddress | null {
  if (!addr || (Array.isArray(addr) && addr.length === 0)) return null;
  const a = Array.isArray(addr) ? addr[0] : addr;
  return {
    id: a.id,
    created_at: a.created_at,
    updated_at: a.updated_at,
    streetName: a.streetName ?? a.street_name ?? "",
    dispensaryName: a.dispensaryName ?? a.dispensary_name ?? "",
    city: a.city ?? "",
    state: a.state ?? "",
    postal: a.postal ?? "",
    practiceDays: a.practiceDays ?? a.practice_days ?? [],
    startTime: a.startTime ?? a.start_time ?? "",
    endTime: a.endTime ?? a.end_time ?? "",
    doctor_id: a.doctor_id,
  };
}

function mapRowToSavedPrescription(rx: any): SavedPrescription {
  const patient = rx.patient;
  // medical_history is unique per patient — Supabase returns it as a single
  // object. Handle an array shape too (if the constraint is ever dropped),
  // taking the latest entry in that case.
  const rawHistory = patient?.medical_history;
  const latestHistory: any = Array.isArray(rawHistory)
    ? [...rawHistory].sort(
        (a, b) => new Date(b?.created_at || 0).getTime() - new Date(a?.created_at || 0).getTime()
      )[0]
    : rawHistory;

  const medicalHistory: MedicalHistory = {};
  if (latestHistory) {
    medicalHistory.chronicDisease = arrayToString(latestHistory.chronic_disease);
    medicalHistory.allergy = arrayToString(latestHistory.allergy);
    medicalHistory.familyDisease = arrayToString(latestHistory.family_disease);
    medicalHistory.previousSurgery = arrayToString(latestHistory.previous_surgery);
    medicalHistory.drugHistory = arrayToString(latestHistory.drug_history);
    medicalHistory.socialHistory = arrayToString(latestHistory.social_history);
  }

  return {
    id: String(rx.id),
    publicId: rx.public_id,
    createdAt: rx.created_at,
    chamberAddress: normalizeChamberAddress(rx.address),
    payload: {
      patientDetails: {
        id: patient?.id,
        name: patient?.name || "",
        age: patient?.age || 0,
        gender: patient?.gender || "male",
        weight: patient?.weight ?? undefined,
        MobileNo: patient?.mobile_no ? Number(patient.mobile_no) : undefined,
        medicalHistory,
      },
      prescribePatient: {
        doctorChamberAddressId: rx.doctor_chamber_add ?? undefined,
        cheifComplaint: rx.cheif_complaint || [],
        diagonosis: rx.diagonosis || [],
        investigationDone: rx.investigation_done || [],
        investigationNeeded: rx.investigation_needed || [],
        extraTreatmentAdvice: rx.extra_treatment_advice || "",
        medicinePrescribed: (rx.medicine_pres || []).map((m: any) => ({
          name: m.name,
          frequency: m.frequency,
          duration: m.duration,
          timing: m.timing,
          otherAdviseOnMedicine: m.other_advice || "",
        })),
      },
    },
  };
}

/**
 * Fetches all prescriptions for a doctor, including the related patient,
 * patient's medical history, and prescribed medicines — in a single query.
 * Results are ordered newest first and mapped to the SavedPrescription shape.
 */
export async function getPrescriptionsByDoctorId(doctorId: number): Promise<SavedPrescription[]> {
  const { data, error } = await supabase
    .from("prescription")
    .select(`
      *,
      patient (*, medical_history (*)),
      medicine_pres (*),
      address!prescription_doctor_chamber_add_fkey (*)
    `)
    .eq("doctor_id", doctorId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching prescriptions:", error);
    throw error;
  }

  return (data || []).map(mapRowToSavedPrescription);
}

/**
 * Fetches a single prescription by its public (UUID) identifier with patient,
 * medical history, and medicines. Scoped to the owning doctor as
 * defense-in-depth on top of RLS.
 */
export async function getPrescriptionByPublicId(publicId: string, doctorId: number): Promise<SavedPrescription> {
  const { data, error } = await supabase
    .from("prescription")
    .select(`
      *,
      patient (*, medical_history (*)),
      medicine_pres (*),
      address!prescription_doctor_chamber_add_fkey (*)
    `)
    .eq("public_id", publicId)
    .eq("doctor_id", doctorId)
    .single();

  if (error || !data) {
    console.error("Error fetching prescription:", error);
    throw error || new Error("Prescription not found");
  }

  return mapRowToSavedPrescription(data);
}

/**
 * Deletes a prescription and its prescribed medicines (children first,
 * since medicine_pres references prescription without cascade).
 */
export async function deletePrescriptionById(prescriptionId: number): Promise<void> {
  const { error: medError } = await supabase
    .from("medicine_pres")
    .delete()
    .eq("prescription_id", prescriptionId);
  if (medError) throw medError;

  const { error: rxError } = await supabase
    .from("prescription")
    .delete()
    .eq("id", prescriptionId);
  if (rxError) throw rxError;
}
