import { supabase } from "@/lib/supabase";
import type { DoctorProfile, DBAddressItem } from "@/types/profile";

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
