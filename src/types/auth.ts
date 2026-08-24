import type { DBAddressItem } from '@/types/profile';
export type { DBAddressItem };

export interface User {
  id: string;
  email: string;
  phone?: string;
}
export interface UserInfo {
  id: number;
  created_at?: string;
  updated_at?: string;
  supabase_id: string;
  email?: string;
  name: string;
  phone?: string | null;
  is_completed: boolean;
  degree?: string | null;
  reg_no?: string | null;
  specialistaion_degree?: string | null;   // DB column has this typo — match exactly
  specialisation?: string | null;
  super_specialisation_degree?: string | null;
  super_specialisation?: string | null;
  other_details?: string | null;
  specialty?: string | null;
}
export interface AuthState {
  initialized: boolean;   // true after AuthProvider's first getSession() call resolves
  isAuthenticated: boolean;
  user: User | null;
  userInfo: UserInfo | null;
  addresses?: DBAddressItem[] | null;
  selectedAddressId?: number | null;
  loading: boolean;
  error: string | null;
}
