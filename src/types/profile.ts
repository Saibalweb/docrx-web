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
