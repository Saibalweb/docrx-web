import { AuthState, User } from "@/types/auth";
import type { DBAddressItem } from "@/types/profile";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const SELECTED_ADDRESS_KEY = 'docrx_selected_address_id';

const loadSelectedAddressId = (): number | null => {
  try {
    const raw = localStorage.getItem(SELECTED_ADDRESS_KEY);
    return raw ? Number(raw) : null;
  } catch {
    return null;
  }
};

const initialAuthState: AuthState = {
  initialized: false,
  isAuthenticated: false,
  user: null,
  userInfo: null,
  addresses: null,
  selectedAddressId: loadSelectedAddressId(),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialAuthState,
  reducers: {
    login: (state: AuthState, action: PayloadAction<User>) => {
      state.initialized = true;
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
      state.error = null;
    },
    setInitialized: (state: AuthState) => {
      state.initialized = true;
    },
    addUserInfo: (state: AuthState, action:  PayloadAction<Partial<AuthState["userInfo"]>>) => {
      state.userInfo = { ...state.userInfo, ...action.payload };
    },
    setAddresses: (state: AuthState, action: PayloadAction<DBAddressItem[]>) => {
      state.addresses = action.payload;
    },
    setSelectedAddressId: (state: AuthState, action: PayloadAction<number>) => {
      state.selectedAddressId = action.payload;
      localStorage.setItem(SELECTED_ADDRESS_KEY, String(action.payload));
    },
    logout: (state: AuthState) => {
      return { ...initialAuthState, initialized: true };
    },
  },
});

export const { login, logout, addUserInfo, setAddresses, setSelectedAddressId, setInitialized } = authSlice.actions;
export default authSlice.reducer;
