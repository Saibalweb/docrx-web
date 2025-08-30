export interface Address {
  id: string;
  street_name: string;
  dispensary_name?: string;
  city: string;
  state: string;
  postal: string;
  practice_days: string[];
  start_time?: string;
  end_time?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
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
  isAuthenticated: boolean;
  user: User | null;
  addresses?: Address[] | null;
  loading: boolean;
  error: string | null;
}
