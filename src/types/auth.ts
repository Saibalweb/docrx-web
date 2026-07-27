import type { DBAddressItem } from '@/services/profileService';
export type { DBAddressItem };

export interface User {
  id: string;
  email: string;
  phone?: string;
}
export interface UserInfo {
  id: string;
  name: string;
  supabase_id: string;
  isCompleted: boolean;
  degree: string;
  regNo: number;
  specialization?: string;
  specialization_degree?: string;
  superspecialization?: string;
  superspecialization_degree?: string;
  other_details?: string;
}
export interface AuthState {
  initialized: boolean;   // true after AuthProvider's first getSession() call resolves
  isAuthenticated: boolean;
  user: User | null;
  userInfo: UserInfo | null;
  addresses?: DBAddressItem[] | null;
  loading: boolean;
  error: string | null;
}
