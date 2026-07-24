import { supabase } from "@/lib/supabase";

export interface DoctorProfile {
  id: number;
  supabase_id: string;
  email: string;
  name: string;
  is_completed: boolean;
  degree: string | null;
  reg_no: string | null;
  specialistaion_degree: string | null;
  specialisation: string | null;
  super_specialisation_degree: string | null;
  super_specialisation: string | null;
  other_details: string | null;
  phone: string | null;
  specialty: string | null;
}

export interface DBAddressItem {
  id: number;
  created_at?: string;
  updated_at?: string;
  streetName: string;
  dispensaryName: string;
  city: string;
  state: string;
  postal: string;
  practiceDays: string[];
  startTime: string;
  endTime: string;
  doctor_id: number;
}

export async function getProfileBySupabaseId(supabaseId: string): Promise<DoctorProfile | null> {
  const { data, error } = await supabase
    .from("doctor")
    .select("*")
    .eq("supabase_id", supabaseId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching doctor profile:", error);
    throw error;
  }
  return data;
}

export async function updateProfile(
  supabaseId: string,
  updates: Partial<Omit<DoctorProfile, "id" | "supabase_id" | "created_at" | "updated_at">>
): Promise<DoctorProfile> {
  const { data, error } = await supabase
    .from("doctor")
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq("supabase_id", supabaseId)
    .select()
    .single();

  if (error) {
    console.error("Error updating doctor profile:", error);
    throw error;
  }
  return data;
}

export async function getAddressesByDoctorId(doctorId: number): Promise<DBAddressItem[]> {
  const { data, error } = await supabase
    .from("address")
    .select("*")
    .eq("doctor_id", doctorId);

  if (error) {
    console.error("Error fetching addresses:", error);
    throw error;
  }
  return data || [];
}

export async function addAddress(address: Omit<DBAddressItem, "id" | "created_at" | "updated_at">): Promise<DBAddressItem> {
  const { data, error } = await supabase
    .from("address")
    .insert([
      {
        ...address,
        updated_at: new Date().toISOString()
      }
    ])
    .select()
    .single();

  if (error) {
    console.error("Error adding address:", error);
    throw error;
  }
  return data;
}
